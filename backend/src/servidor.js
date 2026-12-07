const app = require('./app');
const { PORTA } = require('./config/ambiente');
const { iniciarBancoSql, fecharBancoSql } = require('./config/sqlite');
const { conectarMongoDB, desconectarMongoDB } = require('./config/mongodb');

async function iniciarServidor() {
  try {
    // 1. Conecta ao banco não relacional MongoDB (coleção detalhes_tarefas)
    await conectarMongoDB();
    console.log('Banco não relacional (MongoDB) conectado com sucesso.');

    // 2. Inicializa o banco relacional SQLite (tabelas usuarios e tarefas)
    iniciarBancoSql();
    console.log('Banco relacional (SQLite) inicializado com sucesso.');

    const servidor = app.listen(PORTA, () => {
      console.log(`Servidor backend rodando em http://localhost:${PORTA}`);
    });

    const encerrar = async () => {
      servidor.close(async () => {
        fecharBancoSql();
        await desconectarMongoDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', encerrar);
    process.on('SIGTERM', encerrar);
  } catch (erro) {
    fecharBancoSql();
    console.error('Erro ao iniciar o servidor:', erro.message);
    console.error(
      'Verifique se o MongoDB está em execução ou se a variável MONGODB_URI em backend/.env está correta.'
    );
    process.exit(1);
  }
}

iniciarServidor();
