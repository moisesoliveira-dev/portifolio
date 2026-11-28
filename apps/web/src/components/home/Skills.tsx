import { VelocityMarquee } from '../motion/VelocityMarquee';

export function Skills({ skills }: { skills: string[] }) {
  if (!skills.length) return null;

  // Repete listas curtas para a faixa nunca ficar com buracos.
  const filled = Array.from({ length: Math.ceil(8 / skills.length) }, () => skills).flat();
  const half = Math.ceil(filled.length / 2);
  const rows = [filled, [...filled.slice(half), ...filled.slice(0, half)].reverse()];

  return (
    <section className="skills" aria-label={`Ferramentas: ${skills.join(', ')}`}>
      {rows.map((row, rowIndex) => (
        <VelocityMarquee key={rowIndex} speed={rowIndex ? -2.2 : 2.2} className={`skills__band skills__band--${rowIndex}`}>
          {row.map((skill, index) => (
            <span key={`${skill}-${index}`} aria-hidden>
              {skill} <em>✺</em>
            </span>
          ))}
        </VelocityMarquee>
      ))}
    </section>
  );
}
