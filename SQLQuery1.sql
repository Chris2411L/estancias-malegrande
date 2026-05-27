-- 1. Crear la base de datos de tus rentas
CREATE DATABASE EstanciasMalegrande;
GO

-- 2. Decirle al programa que use esta base de datos
USE EstanciasMalegrande;
GO

-- 3. Crear la tabla automática de reservaciones
CREATE TABLE Reservaciones (
    id INT IDENTITY(1,1) PRIMARY KEY,
    alojamiento VARCHAR(50) NOT NULL,    -- Aquí se guardará: casa_completa, recamara_sencilla, etc.
    cliente VARCHAR(100) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    fecha_entrada DATE NOT NULL,
    fecha_salida DATE NOT NULL,
    estatus VARCHAR(30) DEFAULT 'pendiente_pago',
    fecha_registro DATETIME DEFAULT GETDATE()
);
GO