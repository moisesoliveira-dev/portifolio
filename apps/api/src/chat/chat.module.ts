import { Body, Controller, Get, HttpException, Logger, Module, Post, Res, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import type { ChatEvent, ChatTurn } from '@portfolio/shared';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AIMessage, AIMessageChunk, BaseMessage, HumanMessage } from '@langchain/core/messages';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';
import type { Response } from 'express';
import { config } from '../config';
import { ProfileModule, ProfileService } from '../profile/profile.module';
import { ProjectsModule } from '../projects/projects.module';
import { ProjectsService } from '../projects/projects.service';
import { createPortfolioAgent } from './agent';

class ChatTurnDto implements ChatTurn {
  @IsIn(['user', 'assistant'])
  role: 'user' | 'assistant';

  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  content: string;
}

class ChatDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => ChatTurnDto)
  messages: ChatTurnDto[];
}

const MAX_QUESTION = 800;

/** Teto diário global (em memória), uma trava de custo além do limite por IP. */
class DailyBudget {
  private day = '';
  private used = 0;

  take(limit: number): boolean {
    const today = new Date().toISOString().slice(0, 10);
    if (today !== this.day) {
      this.day = today;
      this.used = 0;
    }
    if (this.used >= limit) return false;
    this.used += 1;
    return true;
  }
}

@Controller('chat')
class ChatController {
  private readonly logger = new Logger('Chat');
  private readonly budget = new DailyBudget();

  constructor(
    private readonly projects: ProjectsService,
    private readonly profile: ProfileService,
  ) {}

  @Get('status')
  status() {
    return { enabled: Boolean(config.chat.apiKey) };
  }

  @Post()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 8, ttl: 60_000 } })
  async chat(@Body() dto: ChatDto, @Res() res: Response) {
    const last = dto.messages[dto.messages.length - 1];
    if (last.role !== 'user' || last.content.length > MAX_QUESTION) {
      throw new HttpException(`Envie uma pergunta de até ${MAX_QUESTION} caracteres.`, 400);
    }
    if (!config.chat.apiKey) throw new ServiceUnavailableException('O chat ainda não foi configurado.');
    if (!this.budget.take(config.chat.dailyLimit)) {
      throw new HttpException('O chat atingiu o limite de hoje. Use o formulário de contato.', 429);
    }

    const { name } = await this.profile.getFull();
    const agent = createPortfolioAgent(this.projects, this.profile, name);

    // O histórico vem do navegador só como texto e precisa começar por uma pergunta.
    const firstUser = dto.messages.findIndex((turn) => turn.role === 'user');
    const history: BaseMessage[] = dto.messages
      .slice(firstUser)
      .map((turn) => (turn.role === 'user' ? new HumanMessage(turn.content) : new AIMessage(turn.content)));

    res.status(200).set({
      'Content-Type': 'text/event-stream; charset=utf-8',
      // no-transform impede que o proxy comprima e segure os pedaços da resposta.
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.flushHeaders();

    const send = (payload: ChatEvent) => res.write(`data: ${JSON.stringify(payload)}\n\n`);
    const abort = new AbortController();
    res.on('close', () => abort.abort());

    try {
      const stream = await agent.stream(
        { messages: history },
        { streamMode: 'messages', recursionLimit: 12, signal: abort.signal },
      );

      let sentText = false;
      let lastNode = '';
      for await (const [message, metadata] of stream) {
        const node = String(metadata.langgraph_node);
        if (node === 'tools' && lastNode !== 'tools') send({ type: 'status', text: 'consultando o portfólio' });
        lastNode = node;
        if (node !== 'assistente' || !AIMessageChunk.isInstance(message)) continue;

        const text = message.text;
        if (text) {
          sentText = true;
          send({ type: 'token', text });
        }
      }

      if (!sentText) send({ type: 'token', text: 'Não consegui responder a essa pergunta. Tente reformular.' });
      send({ type: 'done' });
    } catch (error) {
      if (!abort.signal.aborted) {
        this.logger.error(error instanceof Error ? error.stack : String(error));
        send({ type: 'error', text: 'O assistente falhou agora. Tente de novo em instantes.' });
      }
    } finally {
      res.end();
    }
  }
}

@Module({ imports: [ProjectsModule, ProfileModule], controllers: [ChatController] })
export class ChatModule {}
