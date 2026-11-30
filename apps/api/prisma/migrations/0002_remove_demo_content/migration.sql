-- Remove o conteúdo de demonstração de bancos já inicializados.
-- Só apaga o que ainda está identificado como exemplo; o seed recria o perfil na subida da API.
DELETE FROM "Project" WHERE "slug" LIKE 'exemplo-%' AND "title" LIKE '%(exemplo)';
DELETE FROM "Profile" WHERE "id" = 1 AND "name" = 'Seu Nome';
