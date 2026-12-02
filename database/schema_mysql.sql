-- ============================================================================
-- Projeto: Treffor - Gerenciador de Tarefas Pessoais (MVP)
-- Banco Relacional: MySQL
-- Responsabilidade: Cadastro de usuários, autenticação e quadros pessoais
-- ============================================================================

CREATE DATABASE IF NOT EXISTS treffor_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE treffor_db;

-- ----------------------------------------------------------------------------
-- Tabela: usuarios
-- Armazena os dados cadastrais e as credenciais de autenticação (senha em hash)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- Tabela: quadros
-- Armazena os quadros de organização pessoal pertencentes a cada usuário
-- Relacionamento 1:N -> Um usuário pode possuir vários quadros
-- ON DELETE CASCADE -> Se o usuário for removido, seus quadros também são removidos
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quadros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(100) NOT NULL,
  descricao VARCHAR(255) NULL,
  cor VARCHAR(20) NOT NULL DEFAULT '#2563eb',
  usuario_id INT NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_quadros_usuario
    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- Índice para acelerar a listagem de quadros por usuário
CREATE INDEX idx_quadros_usuario ON quadros(usuario_id);
