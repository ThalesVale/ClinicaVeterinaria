DROP DATABASE IF EXISTS clinicaveterinaria;
CREATE DATABASE clinicaveterinaria;
USE clinicaveterinaria;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(64) NOT NULL
);

CREATE TABLE tutores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARBINARY(255) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(100)
);

CREATE TABLE pets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    especie VARCHAR(50),
    raca VARCHAR(50),
    tutor_id INT NOT NULL,
    FOREIGN KEY (tutor_id) REFERENCES tutores(id)
);

CREATE TABLE agendamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pet_id INT NOT NULL,
    data_agendamento DATE NOT NULL,
    descricao VARCHAR(200),
    FOREIGN KEY (pet_id) REFERENCES pets(id)
);

INSERT INTO usuarios (nome, email, senha) VALUES
('Administrador', 'admin@clinica.com', SHA2('1234', 256)),
('Maria Souza', 'maria@clinica.com', SHA2('1234', 256)),
('Joao Lima', 'joao@clinica.com', SHA2('1234', 256));

INSERT INTO tutores (nome, cpf, telefone, email) VALUES
('Carlos Pereira', AES_ENCRYPT('11122233344', 'saep'), '11988887777', 'carlos@email.com'),
('Ana Santos', AES_ENCRYPT('22233344455', 'saep'), '11977776666', 'ana@email.com'),
('Pedro Alves', AES_ENCRYPT('33344455566', 'saep'), '11966665555', 'pedro@email.com');

INSERT INTO pets (nome, especie, raca, tutor_id) VALUES
('Rex', 'Cachorro', 'Labrador', 1),
('Mimi', 'Gato', 'Siames', 2),
('Bob', 'Cachorro', 'Poodle', 3);

INSERT INTO agendamentos (pet_id, data_agendamento, descricao) VALUES
(1, '2026-12-01', 'Consulta'),
(2, '2026-12-03', 'Vacina'),
(3, '2026-12-05', 'Banho');
