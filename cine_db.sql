-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 20-11-2025 a las 07:19:43
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `cine_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `descuentos`
--

CREATE TABLE `descuentos` (
  `id_descuento` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `tipo` enum('PORCENTAJE','VALOR_FIJO') NOT NULL,
  `valor` decimal(10,2) NOT NULL,
  `dia_semana` tinyint(4) DEFAULT NULL,
  `hora_inicio` time DEFAULT NULL,
  `hora_fin` time DEFAULT NULL,
  `solo_vip` tinyint(1) DEFAULT 0,
  `activo` tinyint(1) DEFAULT 1,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `descuentos`
--

INSERT INTO `descuentos` (`id_descuento`, `nombre`, `tipo`, `valor`, `dia_semana`, `hora_inicio`, `hora_fin`, `solo_vip`, `activo`, `creado_en`, `actualizado_en`) VALUES
(1, 'Descuento VIP 20%', 'PORCENTAJE', 20.00, NULL, NULL, NULL, 1, 1, '2025-11-19 04:58:05', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `funciones`
--

CREATE TABLE `funciones` (
  `id_funcion` int(11) NOT NULL,
  `id_pelicula` int(11) NOT NULL,
  `id_sala` int(11) NOT NULL,
  `fecha_hora_inicio` datetime NOT NULL,
  `fecha_hora_fin` datetime DEFAULT NULL,
  `precio_base` decimal(10,2) NOT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `funciones`
--

INSERT INTO `funciones` (`id_funcion`, `id_pelicula`, `id_sala`, `fecha_hora_inicio`, `fecha_hora_fin`, `precio_base`, `creado_en`, `actualizado_en`) VALUES
(1, 1, 1, '2025-11-20 18:30:00', '2025-11-20 20:30:00', 18000.00, '2025-11-17 01:23:47', NULL),
(2, 1, 2, '2025-11-20 18:30:00', '2025-11-20 20:30:00', 18000.00, '2025-11-17 05:11:04', NULL),
(3, 3, 2, '2025-11-20 12:30:00', '2025-11-20 14:30:00', 18000.00, '2025-11-17 05:16:32', NULL),
(4, 2, 2, '2025-11-20 10:30:00', '2025-11-20 12:30:00', 18000.00, '2025-11-17 05:17:03', NULL),
(5, 4, 3, '2025-11-22 10:30:00', '2025-11-22 12:30:00', 15000.00, '2025-11-20 04:12:36', NULL),
(6, 5, 4, '2025-11-21 14:00:00', '2025-11-21 16:00:00', 15000.00, '2025-11-20 04:13:57', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `loc_sistema`
--

CREATE TABLE `loc_sistema` (
  `id_loc` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `accion` varchar(255) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `fecha_hora` datetime NOT NULL DEFAULT current_timestamp(),
  `duracion_segundos` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `loc_sistema`
--

INSERT INTO `loc_sistema` (`id_loc`, `id_usuario`, `accion`, `descripcion`, `fecha_hora`, `duracion_segundos`) VALUES
(1, 2, 'CREAR_TICKETS_MULTIPLES', 'Compra múltiple de 3 tickets para función 3, sillas: 264, 265, 266', '2025-11-17 00:49:30', NULL),
(2, 1, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 14:28:42', NULL),
(3, 1, 'CREAR_TICKETS_MULTIPLES', 'Compra múltiple de 3 tickets para función 4, sillas: 266, 267, 268', '2025-11-17 14:29:35', NULL),
(4, 1, 'CREAR_RESERVA', 'Reserva 4 para función 4, silla 271', '2025-11-17 14:29:40', NULL),
(5, 1, 'CREAR_RESERVA', 'Reserva 5 para función 4, silla 272', '2025-11-17 14:29:40', NULL),
(6, 1, 'CREAR_RESERVA', 'Reserva 6 para función 4, silla 273', '2025-11-17 14:29:40', NULL),
(7, 1, 'CONFIRMAR_RESERVA', 'Reserva 6 confirmada (lista para generar ticket)', '2025-11-17 14:29:53', NULL),
(8, 2, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 14:33:54', NULL),
(9, 1, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 15:48:15', NULL),
(10, 4, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 15:50:17', NULL),
(11, 4, 'CREAR_TICKETS_MULTIPLES', 'Compra múltiple de 3 tickets para función 1, sillas: 10, 11, 12', '2025-11-17 15:50:46', NULL),
(12, 2, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 15:51:46', NULL),
(13, 2, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 18:47:41', NULL),
(14, 2, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 18:55:03', NULL),
(15, 4, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 19:04:12', NULL),
(16, 2, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 19:12:18', NULL),
(17, 4, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-17 19:22:30', NULL),
(18, 2, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 10:46:15', NULL),
(19, 5, 'REGISTER_CLIENTE', 'Registro de nuevo cliente con email cliente3@cine.com', '2025-11-19 10:53:26', NULL),
(20, 5, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 11:12:44', NULL),
(21, 5, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 11:13:26', NULL),
(22, 5, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 11:14:55', NULL),
(23, 2, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 11:20:28', NULL),
(24, 5, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 14:27:49', NULL),
(25, 5, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 14:52:52', NULL),
(26, 5, 'CREAR_RESERVA', 'Reserva 7 para función 1, silla 251', '2025-11-19 16:22:55', NULL),
(27, 5, 'CREAR_RESERVA', 'Reserva 8 para función 1, silla 252', '2025-11-19 16:22:55', NULL),
(28, 5, 'CREAR_RESERVA', 'Reserva 9 para función 1, silla 253', '2025-11-19 16:22:55', NULL),
(29, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 21 desde reserva 7 para función 1, silla 251', '2025-11-19 16:23:00', NULL),
(30, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 23 desde reserva 8 para función 1, silla 252', '2025-11-19 16:23:00', NULL),
(31, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 22 desde reserva 9 para función 1, silla 253', '2025-11-19 16:23:00', NULL),
(32, 5, 'CREAR_RESERVA', 'Reserva 10 para función 1, silla 129', '2025-11-19 16:28:19', NULL),
(33, 5, 'CREAR_RESERVA', 'Reserva 11 para función 1, silla 128', '2025-11-19 16:31:19', NULL),
(34, 5, 'CREAR_RESERVA', 'Reserva 12 para función 1, silla 127', '2025-11-19 16:33:22', NULL),
(35, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 24 desde reserva 12 para función 1, silla 127', '2025-11-19 16:33:26', NULL),
(36, 5, 'CREAR_RESERVA', 'Reserva 13 para función 1, silla 124', '2025-11-19 16:39:21', NULL),
(37, 5, 'CREAR_RESERVA', 'Reserva 14 para función 1, silla 125', '2025-11-19 16:39:21', NULL),
(38, 5, 'CREAR_RESERVA', 'Reserva 15 para función 1, silla 126', '2025-11-19 16:39:21', NULL),
(39, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 25 desde reserva 14 para función 1, silla 125', '2025-11-19 16:39:31', NULL),
(40, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 26 desde reserva 13 para función 1, silla 124', '2025-11-19 16:39:31', NULL),
(41, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 27 desde reserva 15 para función 1, silla 126', '2025-11-19 16:39:31', NULL),
(42, 5, 'CREAR_RESERVA', 'Reserva 16 para función 1, silla 128', '2025-11-19 16:54:07', NULL),
(43, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 28 desde reserva 16 para función 1, silla 128', '2025-11-19 16:54:15', NULL),
(44, 5, 'CREAR_RESERVA', 'Reserva 17 para función 1, silla 129', '2025-11-19 16:54:47', NULL),
(45, 5, 'CREAR_RESERVA', 'Reserva 18 para función 4, silla 277', '2025-11-19 17:30:06', NULL),
(46, 5, 'CREAR_RESERVA', 'Reserva 19 para función 4, silla 275', '2025-11-19 17:31:44', NULL),
(47, 5, 'CREAR_RESERVA', 'Reserva 20 para función 1, silla 86', '2025-11-19 17:31:59', NULL),
(48, 5, 'CREAR_RESERVA', 'Reserva 21 para función 1, silla 123', '2025-11-19 17:52:46', NULL),
(49, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 29 desde reserva 21 para función 1, silla 123', '2025-11-19 17:52:46', NULL),
(50, 5, 'CREAR_RESERVA', 'Reserva 22 para función 1, silla 122', '2025-11-19 17:52:57', NULL),
(51, 5, 'CREAR_RESERVA', 'Reserva 23 para función 1, silla 129', '2025-11-19 17:56:13', NULL),
(52, 5, 'CREAR_RESERVA', 'Reserva 24 para función 1, silla 130', '2025-11-19 17:58:21', NULL),
(53, 5, 'CREAR_RESERVA', 'Reserva 25 para función 1, silla 129', '2025-11-19 18:48:58', NULL),
(54, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 30 desde reserva 25 para función 1, silla 129', '2025-11-19 18:48:58', NULL),
(55, 5, 'CREAR_RESERVA', 'Reserva 26 para función 1, silla 122', '2025-11-19 19:04:43', NULL),
(56, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 31 desde reserva 26 para función 1, silla 122', '2025-11-19 19:04:43', NULL),
(57, 5, 'CREAR_RESERVA', 'Reserva 27 para función 1, silla 121', '2025-11-19 19:27:18', NULL),
(58, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 32 desde reserva 27 para función 1, silla 121', '2025-11-19 19:27:18', NULL),
(59, 5, 'CREAR_RESERVA', 'Reserva 28 para función 1, silla 130', '2025-11-19 19:33:14', NULL),
(60, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 33 desde reserva 28 para función 1, silla 130', '2025-11-19 19:33:15', NULL),
(61, 5, 'CREAR_RESERVA', 'Reserva 29 para función 4, silla 274', '2025-11-19 19:33:31', NULL),
(62, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 34 desde reserva 29 para función 4, silla 274', '2025-11-19 19:33:31', NULL),
(63, 5, 'CREAR_RESERVA', 'Reserva 30 para función 4, silla 262', '2025-11-19 20:40:09', NULL),
(64, 5, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 35 desde reserva 30 para función 4, silla 262', '2025-11-19 20:40:09', NULL),
(65, 2, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 20:43:59', NULL),
(66, 2, 'CREAR_RESERVA', 'Reserva 31 para función 4, silla 278', '2025-11-19 20:45:10', NULL),
(67, 2, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 36 desde reserva 31 para función 4, silla 278', '2025-11-19 20:45:10', NULL),
(68, 2, 'CREAR_RESERVA', 'Reserva 32 para función 4, silla 291', '2025-11-19 20:46:43', NULL),
(69, 2, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 37 desde reserva 32 para función 4, silla 291', '2025-11-19 20:46:43', NULL),
(70, 2, 'CANCELAR_RESERVA', 'Reserva 1 cancelada', '2025-11-19 20:46:58', NULL),
(71, 2, 'CREAR_RESERVA', 'Reserva 33 para función 1, silla 254', '2025-11-19 21:02:28', NULL),
(72, 2, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 38 desde reserva 33 para función 1, silla 254', '2025-11-19 21:02:28', NULL),
(73, 2, 'CREAR_RESERVA', 'Reserva 34 para función 1, silla 255', '2025-11-19 21:09:46', NULL),
(74, 2, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 39 desde reserva 34 para función 1, silla 255', '2025-11-19 21:09:46', NULL),
(75, 2, 'CREAR_RESERVA', 'Reserva 35 para función 1, silla 256', '2025-11-19 21:14:27', NULL),
(76, 2, 'CREAR_TICKET_DESDE_RESERVA', 'Ticket 40 desde reserva 35 para función 1, silla 256', '2025-11-19 21:14:27', NULL),
(77, 2, 'CREAR_RESERVA', 'Reserva 36 para función 1, silla 257', '2025-11-19 21:35:42', NULL),
(78, 2, 'CREAR_RESERVA', 'Reserva 37 para función 1, silla 258', '2025-11-19 21:42:49', NULL),
(79, 4, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 21:43:09', NULL),
(80, 4, 'CREAR_RESERVA', 'Reserva 38 para función 1, silla 259', '2025-11-19 21:43:16', NULL),
(81, 5, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 21:43:29', NULL),
(82, 1, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 21:59:55', NULL),
(83, 5, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 22:02:58', NULL),
(84, 1, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 22:06:28', NULL),
(85, 3, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 22:16:18', NULL),
(86, 1, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 22:16:37', NULL),
(87, 3, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 22:23:37', NULL),
(88, 5, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 22:36:24', NULL),
(89, 3, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 22:37:00', NULL),
(90, 1, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 22:37:36', NULL),
(91, 7, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 22:38:45', NULL),
(92, 7, 'CREAR_RESERVA', 'Reserva 39 para función 4, silla 296', '2025-11-19 22:39:06', NULL),
(93, 7, 'CREAR_RESERVA', 'Reserva 40 para función 1, silla 260', '2025-11-19 22:39:37', NULL),
(94, 1, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 23:10:26', NULL),
(95, 3, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 23:12:58', NULL),
(96, 1, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-19 23:38:20', NULL),
(97, 1, 'CREAR_RESERVA', 'Reserva 41 para función 6, silla 485', '2025-11-20 00:15:03', NULL),
(98, 8, 'REGISTER_CLIENTE', 'Registro de nuevo cliente con email cliente@correo.com', '2025-11-20 00:25:44', NULL),
(99, 8, 'LOGIN', 'Inicio de sesión exitoso', '2025-11-20 00:25:54', NULL),
(100, 8, 'CREAR_RESERVA', 'Reserva 42 para función 4, silla 282', '2025-11-20 00:26:23', NULL),
(101, 8, 'CREAR_RESERVA', 'Reserva 43 para función 4, silla 283', '2025-11-20 00:26:23', NULL),
(102, 8, 'CREAR_RESERVA', 'Reserva 44 para función 1, silla 241', '2025-11-20 00:26:59', NULL),
(103, 8, 'CREAR_RESERVA', 'Reserva 45 para función 5, silla 373', '2025-11-20 00:27:28', NULL),
(104, 8, 'CREAR_RESERVA', 'Reserva 46 para función 5, silla 374', '2025-11-20 00:27:28', NULL),
(105, 8, 'CHAT_RECOMENDADOR', 'Recomendaciones generadas para mensaje: \"¿que me recomiendas para el viernes en la tarde?\" (1 funciones sugeridas)', '2025-11-20 00:48:48', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `peliculas`
--

CREATE TABLE `peliculas` (
  `id_pelicula` int(11) NOT NULL,
  `titulo` varchar(200) NOT NULL,
  `sinopsis` text DEFAULT NULL,
  `duracion_min` int(11) DEFAULT NULL,
  `clasificacion` varchar(20) DEFAULT NULL,
  `genero` varchar(50) DEFAULT NULL,
  `poster_url` varchar(255) DEFAULT NULL,
  `estado` enum('EN_CARTELERA','INACTIVA') DEFAULT 'EN_CARTELERA',
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `peliculas`
--

INSERT INTO `peliculas` (`id_pelicula`, `titulo`, `sinopsis`, `duracion_min`, `clasificacion`, `genero`, `poster_url`, `estado`, `creado_en`, `actualizado_en`) VALUES
(1, 'Avatar 3', 'Pelicula de ciencia ficción', 180, 'PG-13', 'Acción', 'https://m.media-amazon.com/images/M/MV5BZDYxY2I1OGMtN2Y4MS00ZmU1LTgyNDAtODA0MzAyYjI0N2Y2XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg', 'EN_CARTELERA', '2025-11-16 23:32:09', '2025-11-19 16:21:27'),
(2, 'Ben 10 vs Goku', 'Pelicula de ciencia ficción', 120, 'PG-13', 'Acción', 'https://static.wikia.nocookie.net/bb9efc56-a2bb-4305-955b-de5f80791132', 'EN_CARTELERA', '2025-11-17 02:53:26', '2025-11-19 16:07:14'),
(3, 'Holman pasa calculo II', 'Pelicula de risa', 120, 'PG-13', 'Comedia', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQfmuqRGrEqs-uYcrTtHDgn1U0ekgtCcsUYvg&s', 'EN_CARTELERA', '2025-11-17 05:15:43', '2025-11-19 16:22:16'),
(4, 'Tom  & Jeryy', 'Tom y Jerry en la ciudad', 90, '+7', 'Comedia', 'https://m.media-amazon.com/images/M/MV5BNDQ1ZjdjNGItYWFjMi00MzgzLTkyOGMtODdiNzJiMTEzM2EyXkEyXkFqcGc@._V1_.jpg', 'EN_CARTELERA', '2025-11-20 03:08:59', '2025-11-20 03:10:50'),
(5, 'Encanto', 'Un conflicto armado obliga a Pedro y Alma Madrigal, un joven matrimonio, a huir de su pueblo natal en Colombia con sus trillizos Julieta, Pepa y Bruno. Los atacantes matan a Pedro, pero la vela de Alma repele mágicamente a los atacantes y crea la Casita, una casa sensible para la familia situada en Encanto, un reino mágico, bordeado por altas montañas.', 100, '+7', 'Comedia', 'https://lumiere-a.akamaihd.net/v1/images/image_adf151ff.jpeg', 'EN_CARTELERA', '2025-11-20 03:34:43', '2025-11-20 03:35:17');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reservas`
--

CREATE TABLE `reservas` (
  `id_reserva` int(11) NOT NULL,
  `id_funcion` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_silla` int(11) NOT NULL,
  `fecha_reserva` datetime NOT NULL DEFAULT current_timestamp(),
  `expira_en` datetime NOT NULL,
  `estado` enum('PENDIENTE','CONFIRMADA','CANCELADA','EXPIRADA') DEFAULT 'PENDIENTE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `reservas`
--

INSERT INTO `reservas` (`id_reserva`, `id_funcion`, `id_usuario`, `id_silla`, `fecha_reserva`, `expira_en`, `estado`) VALUES
(1, 1, 2, 1, '2025-11-16 20:31:19', '2025-11-16 20:46:19', 'CANCELADA'),
(2, 1, 2, 1, '2025-11-16 21:57:06', '2025-11-16 22:12:06', 'PENDIENTE'),
(3, 2, 2, 261, '2025-11-17 00:21:56', '2025-11-17 00:36:56', 'PENDIENTE'),
(4, 4, 1, 271, '2025-11-17 14:29:40', '2025-11-17 14:44:40', 'PENDIENTE'),
(5, 4, 1, 272, '2025-11-17 14:29:40', '2025-11-17 14:44:40', 'PENDIENTE'),
(6, 4, 1, 273, '2025-11-17 14:29:40', '2025-11-17 14:44:40', 'CONFIRMADA'),
(7, 1, 5, 251, '2025-11-19 16:22:55', '2025-11-19 16:37:55', 'CONFIRMADA'),
(8, 1, 5, 252, '2025-11-19 16:22:55', '2025-11-19 16:37:55', 'CONFIRMADA'),
(9, 1, 5, 253, '2025-11-19 16:22:55', '2025-11-19 16:37:55', 'CONFIRMADA'),
(10, 1, 5, 129, '2025-11-19 16:28:19', '2025-11-19 16:43:19', 'PENDIENTE'),
(11, 1, 5, 128, '2025-11-19 16:31:19', '2025-11-19 16:46:19', 'PENDIENTE'),
(12, 1, 5, 127, '2025-11-19 16:33:22', '2025-11-19 16:48:22', 'CONFIRMADA'),
(13, 1, 5, 124, '2025-11-19 16:39:21', '2025-11-19 16:54:21', 'CONFIRMADA'),
(14, 1, 5, 125, '2025-11-19 16:39:21', '2025-11-19 16:54:21', 'CONFIRMADA'),
(15, 1, 5, 126, '2025-11-19 16:39:21', '2025-11-19 16:54:21', 'CONFIRMADA'),
(16, 1, 5, 128, '2025-11-19 16:54:07', '2025-11-19 17:09:07', 'CONFIRMADA'),
(17, 1, 5, 129, '2025-11-19 16:54:47', '2025-11-19 17:09:47', 'PENDIENTE'),
(18, 4, 5, 277, '2025-11-19 17:30:06', '2025-11-19 17:45:06', 'PENDIENTE'),
(19, 4, 5, 275, '2025-11-19 17:31:44', '2025-11-19 17:46:44', 'PENDIENTE'),
(20, 1, 5, 86, '2025-11-19 17:31:59', '2025-11-19 17:46:59', 'PENDIENTE'),
(21, 1, 5, 123, '2025-11-19 17:52:46', '2025-11-19 18:07:46', 'CONFIRMADA'),
(22, 1, 5, 122, '2025-11-19 17:52:57', '2025-11-19 18:07:57', 'PENDIENTE'),
(23, 1, 5, 129, '2025-11-19 17:56:13', '2025-11-19 18:11:13', 'PENDIENTE'),
(24, 1, 5, 130, '2025-11-19 17:58:21', '2025-11-19 18:13:21', 'PENDIENTE'),
(25, 1, 5, 129, '2025-11-19 18:48:58', '2025-11-19 19:03:58', 'CONFIRMADA'),
(26, 1, 5, 122, '2025-11-19 19:04:43', '2025-11-19 19:19:43', 'CONFIRMADA'),
(27, 1, 5, 121, '2025-11-19 19:27:18', '2025-11-19 19:42:18', 'CONFIRMADA'),
(28, 1, 5, 130, '2025-11-19 19:33:14', '2025-11-19 19:48:14', 'CONFIRMADA'),
(29, 4, 5, 274, '2025-11-19 19:33:31', '2025-11-19 19:48:31', 'CONFIRMADA'),
(30, 4, 5, 262, '2025-11-19 20:40:09', '2025-11-19 20:55:09', 'CONFIRMADA'),
(31, 4, 2, 278, '2025-11-19 20:45:10', '2025-11-19 21:00:10', 'CONFIRMADA'),
(32, 4, 2, 291, '2025-11-19 20:46:43', '2025-11-19 21:01:43', 'CONFIRMADA'),
(33, 1, 2, 254, '2025-11-19 21:02:28', '2025-11-19 21:17:28', 'CONFIRMADA'),
(34, 1, 2, 255, '2025-11-19 21:09:46', '2025-11-19 21:24:46', 'CONFIRMADA'),
(35, 1, 2, 256, '2025-11-19 21:14:27', '2025-11-19 21:29:27', 'CONFIRMADA'),
(36, 1, 2, 257, '2025-11-19 21:35:42', '2025-11-19 21:50:42', 'CONFIRMADA'),
(37, 1, 2, 258, '2025-11-19 21:42:49', '2025-11-19 21:57:49', 'CONFIRMADA'),
(38, 1, 4, 259, '2025-11-19 21:43:16', '2025-11-19 21:58:16', 'CONFIRMADA'),
(39, 4, 7, 296, '2025-11-19 22:39:06', '2025-11-19 22:54:06', 'CONFIRMADA'),
(40, 1, 7, 260, '2025-11-19 22:39:37', '2025-11-19 22:54:37', 'CONFIRMADA'),
(41, 6, 1, 485, '2025-11-20 00:15:03', '2025-11-20 00:30:03', 'CONFIRMADA'),
(42, 4, 8, 282, '2025-11-20 00:26:23', '2025-11-20 00:41:23', 'CONFIRMADA'),
(43, 4, 8, 283, '2025-11-20 00:26:23', '2025-11-20 00:41:23', 'CONFIRMADA'),
(44, 1, 8, 241, '2025-11-20 00:26:59', '2025-11-20 00:41:59', 'CONFIRMADA'),
(45, 5, 8, 373, '2025-11-20 00:27:28', '2025-11-20 00:42:28', 'CONFIRMADA'),
(46, 5, 8, 374, '2025-11-20 00:27:28', '2025-11-20 00:42:28', 'CONFIRMADA');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id_rol` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id_rol`, `nombre`) VALUES
(1, 'ADMIN'),
(2, 'CAJERO'),
(3, 'CLIENTE');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `salas`
--

CREATE TABLE `salas` (
  `id_sala` int(11) NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `capacidad` int(11) NOT NULL,
  `filas` int(11) NOT NULL,
  `sillas_por_fila` int(11) NOT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `salas`
--

INSERT INTO `salas` (`id_sala`, `nombre`, `capacidad`, `filas`, `sillas_por_fila`, `creado_en`, `actualizado_en`) VALUES
(1, 'Sala 1', 260, 13, 10, '2025-11-17 01:20:27', NULL),
(2, 'Sala 2', 40, 2, 10, '2025-11-17 02:54:12', NULL),
(3, 'Sala 3', 160, 10, 8, '2025-11-20 04:11:01', NULL),
(4, 'Sala 4', 50, 5, 5, '2025-11-20 04:13:06', NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sillas`
--

CREATE TABLE `sillas` (
  `id_silla` int(11) NOT NULL,
  `id_sala` int(11) NOT NULL,
  `bloque` tinyint(4) NOT NULL,
  `fila` char(1) NOT NULL,
  `numero` int(11) NOT NULL,
  `codigo` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `sillas`
--

INSERT INTO `sillas` (`id_silla`, `id_sala`, `bloque`, `fila`, `numero`, `codigo`) VALUES
(1, 1, 1, 'A', 1, 'B1A1'),
(2, 1, 1, 'A', 2, 'B1A2'),
(3, 1, 1, 'A', 3, 'B1A3'),
(4, 1, 1, 'A', 4, 'B1A4'),
(5, 1, 1, 'A', 5, 'B1A5'),
(6, 1, 1, 'A', 6, 'B1A6'),
(7, 1, 1, 'A', 7, 'B1A7'),
(8, 1, 1, 'A', 8, 'B1A8'),
(9, 1, 1, 'A', 9, 'B1A9'),
(10, 1, 1, 'A', 10, 'B1A10'),
(11, 1, 1, 'B', 1, 'B1B1'),
(12, 1, 1, 'B', 2, 'B1B2'),
(13, 1, 1, 'B', 3, 'B1B3'),
(14, 1, 1, 'B', 4, 'B1B4'),
(15, 1, 1, 'B', 5, 'B1B5'),
(16, 1, 1, 'B', 6, 'B1B6'),
(17, 1, 1, 'B', 7, 'B1B7'),
(18, 1, 1, 'B', 8, 'B1B8'),
(19, 1, 1, 'B', 9, 'B1B9'),
(20, 1, 1, 'B', 10, 'B1B10'),
(21, 1, 1, 'C', 1, 'B1C1'),
(22, 1, 1, 'C', 2, 'B1C2'),
(23, 1, 1, 'C', 3, 'B1C3'),
(24, 1, 1, 'C', 4, 'B1C4'),
(25, 1, 1, 'C', 5, 'B1C5'),
(26, 1, 1, 'C', 6, 'B1C6'),
(27, 1, 1, 'C', 7, 'B1C7'),
(28, 1, 1, 'C', 8, 'B1C8'),
(29, 1, 1, 'C', 9, 'B1C9'),
(30, 1, 1, 'C', 10, 'B1C10'),
(31, 1, 1, 'D', 1, 'B1D1'),
(32, 1, 1, 'D', 2, 'B1D2'),
(33, 1, 1, 'D', 3, 'B1D3'),
(34, 1, 1, 'D', 4, 'B1D4'),
(35, 1, 1, 'D', 5, 'B1D5'),
(36, 1, 1, 'D', 6, 'B1D6'),
(37, 1, 1, 'D', 7, 'B1D7'),
(38, 1, 1, 'D', 8, 'B1D8'),
(39, 1, 1, 'D', 9, 'B1D9'),
(40, 1, 1, 'D', 10, 'B1D10'),
(41, 1, 1, 'E', 1, 'B1E1'),
(42, 1, 1, 'E', 2, 'B1E2'),
(43, 1, 1, 'E', 3, 'B1E3'),
(44, 1, 1, 'E', 4, 'B1E4'),
(45, 1, 1, 'E', 5, 'B1E5'),
(46, 1, 1, 'E', 6, 'B1E6'),
(47, 1, 1, 'E', 7, 'B1E7'),
(48, 1, 1, 'E', 8, 'B1E8'),
(49, 1, 1, 'E', 9, 'B1E9'),
(50, 1, 1, 'E', 10, 'B1E10'),
(51, 1, 1, 'F', 1, 'B1F1'),
(52, 1, 1, 'F', 2, 'B1F2'),
(53, 1, 1, 'F', 3, 'B1F3'),
(54, 1, 1, 'F', 4, 'B1F4'),
(55, 1, 1, 'F', 5, 'B1F5'),
(56, 1, 1, 'F', 6, 'B1F6'),
(57, 1, 1, 'F', 7, 'B1F7'),
(58, 1, 1, 'F', 8, 'B1F8'),
(59, 1, 1, 'F', 9, 'B1F9'),
(60, 1, 1, 'F', 10, 'B1F10'),
(61, 1, 1, 'G', 1, 'B1G1'),
(62, 1, 1, 'G', 2, 'B1G2'),
(63, 1, 1, 'G', 3, 'B1G3'),
(64, 1, 1, 'G', 4, 'B1G4'),
(65, 1, 1, 'G', 5, 'B1G5'),
(66, 1, 1, 'G', 6, 'B1G6'),
(67, 1, 1, 'G', 7, 'B1G7'),
(68, 1, 1, 'G', 8, 'B1G8'),
(69, 1, 1, 'G', 9, 'B1G9'),
(70, 1, 1, 'G', 10, 'B1G10'),
(71, 1, 1, 'H', 1, 'B1H1'),
(72, 1, 1, 'H', 2, 'B1H2'),
(73, 1, 1, 'H', 3, 'B1H3'),
(74, 1, 1, 'H', 4, 'B1H4'),
(75, 1, 1, 'H', 5, 'B1H5'),
(76, 1, 1, 'H', 6, 'B1H6'),
(77, 1, 1, 'H', 7, 'B1H7'),
(78, 1, 1, 'H', 8, 'B1H8'),
(79, 1, 1, 'H', 9, 'B1H9'),
(80, 1, 1, 'H', 10, 'B1H10'),
(81, 1, 1, 'I', 1, 'B1I1'),
(82, 1, 1, 'I', 2, 'B1I2'),
(83, 1, 1, 'I', 3, 'B1I3'),
(84, 1, 1, 'I', 4, 'B1I4'),
(85, 1, 1, 'I', 5, 'B1I5'),
(86, 1, 1, 'I', 6, 'B1I6'),
(87, 1, 1, 'I', 7, 'B1I7'),
(88, 1, 1, 'I', 8, 'B1I8'),
(89, 1, 1, 'I', 9, 'B1I9'),
(90, 1, 1, 'I', 10, 'B1I10'),
(91, 1, 1, 'J', 1, 'B1J1'),
(92, 1, 1, 'J', 2, 'B1J2'),
(93, 1, 1, 'J', 3, 'B1J3'),
(94, 1, 1, 'J', 4, 'B1J4'),
(95, 1, 1, 'J', 5, 'B1J5'),
(96, 1, 1, 'J', 6, 'B1J6'),
(97, 1, 1, 'J', 7, 'B1J7'),
(98, 1, 1, 'J', 8, 'B1J8'),
(99, 1, 1, 'J', 9, 'B1J9'),
(100, 1, 1, 'J', 10, 'B1J10'),
(101, 1, 1, 'K', 1, 'B1K1'),
(102, 1, 1, 'K', 2, 'B1K2'),
(103, 1, 1, 'K', 3, 'B1K3'),
(104, 1, 1, 'K', 4, 'B1K4'),
(105, 1, 1, 'K', 5, 'B1K5'),
(106, 1, 1, 'K', 6, 'B1K6'),
(107, 1, 1, 'K', 7, 'B1K7'),
(108, 1, 1, 'K', 8, 'B1K8'),
(109, 1, 1, 'K', 9, 'B1K9'),
(110, 1, 1, 'K', 10, 'B1K10'),
(111, 1, 1, 'L', 1, 'B1L1'),
(112, 1, 1, 'L', 2, 'B1L2'),
(113, 1, 1, 'L', 3, 'B1L3'),
(114, 1, 1, 'L', 4, 'B1L4'),
(115, 1, 1, 'L', 5, 'B1L5'),
(116, 1, 1, 'L', 6, 'B1L6'),
(117, 1, 1, 'L', 7, 'B1L7'),
(118, 1, 1, 'L', 8, 'B1L8'),
(119, 1, 1, 'L', 9, 'B1L9'),
(120, 1, 1, 'L', 10, 'B1L10'),
(121, 1, 1, 'M', 1, 'B1M1'),
(122, 1, 1, 'M', 2, 'B1M2'),
(123, 1, 1, 'M', 3, 'B1M3'),
(124, 1, 1, 'M', 4, 'B1M4'),
(125, 1, 1, 'M', 5, 'B1M5'),
(126, 1, 1, 'M', 6, 'B1M6'),
(127, 1, 1, 'M', 7, 'B1M7'),
(128, 1, 1, 'M', 8, 'B1M8'),
(129, 1, 1, 'M', 9, 'B1M9'),
(130, 1, 1, 'M', 10, 'B1M10'),
(131, 1, 2, 'A', 1, 'B2A1'),
(132, 1, 2, 'A', 2, 'B2A2'),
(133, 1, 2, 'A', 3, 'B2A3'),
(134, 1, 2, 'A', 4, 'B2A4'),
(135, 1, 2, 'A', 5, 'B2A5'),
(136, 1, 2, 'A', 6, 'B2A6'),
(137, 1, 2, 'A', 7, 'B2A7'),
(138, 1, 2, 'A', 8, 'B2A8'),
(139, 1, 2, 'A', 9, 'B2A9'),
(140, 1, 2, 'A', 10, 'B2A10'),
(141, 1, 2, 'B', 1, 'B2B1'),
(142, 1, 2, 'B', 2, 'B2B2'),
(143, 1, 2, 'B', 3, 'B2B3'),
(144, 1, 2, 'B', 4, 'B2B4'),
(145, 1, 2, 'B', 5, 'B2B5'),
(146, 1, 2, 'B', 6, 'B2B6'),
(147, 1, 2, 'B', 7, 'B2B7'),
(148, 1, 2, 'B', 8, 'B2B8'),
(149, 1, 2, 'B', 9, 'B2B9'),
(150, 1, 2, 'B', 10, 'B2B10'),
(151, 1, 2, 'C', 1, 'B2C1'),
(152, 1, 2, 'C', 2, 'B2C2'),
(153, 1, 2, 'C', 3, 'B2C3'),
(154, 1, 2, 'C', 4, 'B2C4'),
(155, 1, 2, 'C', 5, 'B2C5'),
(156, 1, 2, 'C', 6, 'B2C6'),
(157, 1, 2, 'C', 7, 'B2C7'),
(158, 1, 2, 'C', 8, 'B2C8'),
(159, 1, 2, 'C', 9, 'B2C9'),
(160, 1, 2, 'C', 10, 'B2C10'),
(161, 1, 2, 'D', 1, 'B2D1'),
(162, 1, 2, 'D', 2, 'B2D2'),
(163, 1, 2, 'D', 3, 'B2D3'),
(164, 1, 2, 'D', 4, 'B2D4'),
(165, 1, 2, 'D', 5, 'B2D5'),
(166, 1, 2, 'D', 6, 'B2D6'),
(167, 1, 2, 'D', 7, 'B2D7'),
(168, 1, 2, 'D', 8, 'B2D8'),
(169, 1, 2, 'D', 9, 'B2D9'),
(170, 1, 2, 'D', 10, 'B2D10'),
(171, 1, 2, 'E', 1, 'B2E1'),
(172, 1, 2, 'E', 2, 'B2E2'),
(173, 1, 2, 'E', 3, 'B2E3'),
(174, 1, 2, 'E', 4, 'B2E4'),
(175, 1, 2, 'E', 5, 'B2E5'),
(176, 1, 2, 'E', 6, 'B2E6'),
(177, 1, 2, 'E', 7, 'B2E7'),
(178, 1, 2, 'E', 8, 'B2E8'),
(179, 1, 2, 'E', 9, 'B2E9'),
(180, 1, 2, 'E', 10, 'B2E10'),
(181, 1, 2, 'F', 1, 'B2F1'),
(182, 1, 2, 'F', 2, 'B2F2'),
(183, 1, 2, 'F', 3, 'B2F3'),
(184, 1, 2, 'F', 4, 'B2F4'),
(185, 1, 2, 'F', 5, 'B2F5'),
(186, 1, 2, 'F', 6, 'B2F6'),
(187, 1, 2, 'F', 7, 'B2F7'),
(188, 1, 2, 'F', 8, 'B2F8'),
(189, 1, 2, 'F', 9, 'B2F9'),
(190, 1, 2, 'F', 10, 'B2F10'),
(191, 1, 2, 'G', 1, 'B2G1'),
(192, 1, 2, 'G', 2, 'B2G2'),
(193, 1, 2, 'G', 3, 'B2G3'),
(194, 1, 2, 'G', 4, 'B2G4'),
(195, 1, 2, 'G', 5, 'B2G5'),
(196, 1, 2, 'G', 6, 'B2G6'),
(197, 1, 2, 'G', 7, 'B2G7'),
(198, 1, 2, 'G', 8, 'B2G8'),
(199, 1, 2, 'G', 9, 'B2G9'),
(200, 1, 2, 'G', 10, 'B2G10'),
(201, 1, 2, 'H', 1, 'B2H1'),
(202, 1, 2, 'H', 2, 'B2H2'),
(203, 1, 2, 'H', 3, 'B2H3'),
(204, 1, 2, 'H', 4, 'B2H4'),
(205, 1, 2, 'H', 5, 'B2H5'),
(206, 1, 2, 'H', 6, 'B2H6'),
(207, 1, 2, 'H', 7, 'B2H7'),
(208, 1, 2, 'H', 8, 'B2H8'),
(209, 1, 2, 'H', 9, 'B2H9'),
(210, 1, 2, 'H', 10, 'B2H10'),
(211, 1, 2, 'I', 1, 'B2I1'),
(212, 1, 2, 'I', 2, 'B2I2'),
(213, 1, 2, 'I', 3, 'B2I3'),
(214, 1, 2, 'I', 4, 'B2I4'),
(215, 1, 2, 'I', 5, 'B2I5'),
(216, 1, 2, 'I', 6, 'B2I6'),
(217, 1, 2, 'I', 7, 'B2I7'),
(218, 1, 2, 'I', 8, 'B2I8'),
(219, 1, 2, 'I', 9, 'B2I9'),
(220, 1, 2, 'I', 10, 'B2I10'),
(221, 1, 2, 'J', 1, 'B2J1'),
(222, 1, 2, 'J', 2, 'B2J2'),
(223, 1, 2, 'J', 3, 'B2J3'),
(224, 1, 2, 'J', 4, 'B2J4'),
(225, 1, 2, 'J', 5, 'B2J5'),
(226, 1, 2, 'J', 6, 'B2J6'),
(227, 1, 2, 'J', 7, 'B2J7'),
(228, 1, 2, 'J', 8, 'B2J8'),
(229, 1, 2, 'J', 9, 'B2J9'),
(230, 1, 2, 'J', 10, 'B2J10'),
(231, 1, 2, 'K', 1, 'B2K1'),
(232, 1, 2, 'K', 2, 'B2K2'),
(233, 1, 2, 'K', 3, 'B2K3'),
(234, 1, 2, 'K', 4, 'B2K4'),
(235, 1, 2, 'K', 5, 'B2K5'),
(236, 1, 2, 'K', 6, 'B2K6'),
(237, 1, 2, 'K', 7, 'B2K7'),
(238, 1, 2, 'K', 8, 'B2K8'),
(239, 1, 2, 'K', 9, 'B2K9'),
(240, 1, 2, 'K', 10, 'B2K10'),
(241, 1, 2, 'L', 1, 'B2L1'),
(242, 1, 2, 'L', 2, 'B2L2'),
(243, 1, 2, 'L', 3, 'B2L3'),
(244, 1, 2, 'L', 4, 'B2L4'),
(245, 1, 2, 'L', 5, 'B2L5'),
(246, 1, 2, 'L', 6, 'B2L6'),
(247, 1, 2, 'L', 7, 'B2L7'),
(248, 1, 2, 'L', 8, 'B2L8'),
(249, 1, 2, 'L', 9, 'B2L9'),
(250, 1, 2, 'L', 10, 'B2L10'),
(251, 1, 2, 'M', 1, 'B2M1'),
(252, 1, 2, 'M', 2, 'B2M2'),
(253, 1, 2, 'M', 3, 'B2M3'),
(254, 1, 2, 'M', 4, 'B2M4'),
(255, 1, 2, 'M', 5, 'B2M5'),
(256, 1, 2, 'M', 6, 'B2M6'),
(257, 1, 2, 'M', 7, 'B2M7'),
(258, 1, 2, 'M', 8, 'B2M8'),
(259, 1, 2, 'M', 9, 'B2M9'),
(260, 1, 2, 'M', 10, 'B2M10'),
(261, 2, 1, 'A', 1, 'B1A1'),
(262, 2, 1, 'A', 2, 'B1A2'),
(263, 2, 1, 'A', 3, 'B1A3'),
(264, 2, 1, 'A', 4, 'B1A4'),
(265, 2, 1, 'A', 5, 'B1A5'),
(266, 2, 1, 'A', 6, 'B1A6'),
(267, 2, 1, 'A', 7, 'B1A7'),
(268, 2, 1, 'A', 8, 'B1A8'),
(269, 2, 1, 'A', 9, 'B1A9'),
(270, 2, 1, 'A', 10, 'B1A10'),
(271, 2, 1, 'B', 1, 'B1B1'),
(272, 2, 1, 'B', 2, 'B1B2'),
(273, 2, 1, 'B', 3, 'B1B3'),
(274, 2, 1, 'B', 4, 'B1B4'),
(275, 2, 1, 'B', 5, 'B1B5'),
(276, 2, 1, 'B', 6, 'B1B6'),
(277, 2, 1, 'B', 7, 'B1B7'),
(278, 2, 1, 'B', 8, 'B1B8'),
(279, 2, 1, 'B', 9, 'B1B9'),
(280, 2, 1, 'B', 10, 'B1B10'),
(281, 2, 2, 'A', 1, 'B2A1'),
(282, 2, 2, 'A', 2, 'B2A2'),
(283, 2, 2, 'A', 3, 'B2A3'),
(284, 2, 2, 'A', 4, 'B2A4'),
(285, 2, 2, 'A', 5, 'B2A5'),
(286, 2, 2, 'A', 6, 'B2A6'),
(287, 2, 2, 'A', 7, 'B2A7'),
(288, 2, 2, 'A', 8, 'B2A8'),
(289, 2, 2, 'A', 9, 'B2A9'),
(290, 2, 2, 'A', 10, 'B2A10'),
(291, 2, 2, 'B', 1, 'B2B1'),
(292, 2, 2, 'B', 2, 'B2B2'),
(293, 2, 2, 'B', 3, 'B2B3'),
(294, 2, 2, 'B', 4, 'B2B4'),
(295, 2, 2, 'B', 5, 'B2B5'),
(296, 2, 2, 'B', 6, 'B2B6'),
(297, 2, 2, 'B', 7, 'B2B7'),
(298, 2, 2, 'B', 8, 'B2B8'),
(299, 2, 2, 'B', 9, 'B2B9'),
(300, 2, 2, 'B', 10, 'B2B10'),
(301, 3, 1, 'A', 1, 'B1A1'),
(302, 3, 1, 'A', 2, 'B1A2'),
(303, 3, 1, 'A', 3, 'B1A3'),
(304, 3, 1, 'A', 4, 'B1A4'),
(305, 3, 1, 'A', 5, 'B1A5'),
(306, 3, 1, 'A', 6, 'B1A6'),
(307, 3, 1, 'A', 7, 'B1A7'),
(308, 3, 1, 'A', 8, 'B1A8'),
(309, 3, 1, 'B', 1, 'B1B1'),
(310, 3, 1, 'B', 2, 'B1B2'),
(311, 3, 1, 'B', 3, 'B1B3'),
(312, 3, 1, 'B', 4, 'B1B4'),
(313, 3, 1, 'B', 5, 'B1B5'),
(314, 3, 1, 'B', 6, 'B1B6'),
(315, 3, 1, 'B', 7, 'B1B7'),
(316, 3, 1, 'B', 8, 'B1B8'),
(317, 3, 1, 'C', 1, 'B1C1'),
(318, 3, 1, 'C', 2, 'B1C2'),
(319, 3, 1, 'C', 3, 'B1C3'),
(320, 3, 1, 'C', 4, 'B1C4'),
(321, 3, 1, 'C', 5, 'B1C5'),
(322, 3, 1, 'C', 6, 'B1C6'),
(323, 3, 1, 'C', 7, 'B1C7'),
(324, 3, 1, 'C', 8, 'B1C8'),
(325, 3, 1, 'D', 1, 'B1D1'),
(326, 3, 1, 'D', 2, 'B1D2'),
(327, 3, 1, 'D', 3, 'B1D3'),
(328, 3, 1, 'D', 4, 'B1D4'),
(329, 3, 1, 'D', 5, 'B1D5'),
(330, 3, 1, 'D', 6, 'B1D6'),
(331, 3, 1, 'D', 7, 'B1D7'),
(332, 3, 1, 'D', 8, 'B1D8'),
(333, 3, 1, 'E', 1, 'B1E1'),
(334, 3, 1, 'E', 2, 'B1E2'),
(335, 3, 1, 'E', 3, 'B1E3'),
(336, 3, 1, 'E', 4, 'B1E4'),
(337, 3, 1, 'E', 5, 'B1E5'),
(338, 3, 1, 'E', 6, 'B1E6'),
(339, 3, 1, 'E', 7, 'B1E7'),
(340, 3, 1, 'E', 8, 'B1E8'),
(341, 3, 1, 'F', 1, 'B1F1'),
(342, 3, 1, 'F', 2, 'B1F2'),
(343, 3, 1, 'F', 3, 'B1F3'),
(344, 3, 1, 'F', 4, 'B1F4'),
(345, 3, 1, 'F', 5, 'B1F5'),
(346, 3, 1, 'F', 6, 'B1F6'),
(347, 3, 1, 'F', 7, 'B1F7'),
(348, 3, 1, 'F', 8, 'B1F8'),
(349, 3, 1, 'G', 1, 'B1G1'),
(350, 3, 1, 'G', 2, 'B1G2'),
(351, 3, 1, 'G', 3, 'B1G3'),
(352, 3, 1, 'G', 4, 'B1G4'),
(353, 3, 1, 'G', 5, 'B1G5'),
(354, 3, 1, 'G', 6, 'B1G6'),
(355, 3, 1, 'G', 7, 'B1G7'),
(356, 3, 1, 'G', 8, 'B1G8'),
(357, 3, 1, 'H', 1, 'B1H1'),
(358, 3, 1, 'H', 2, 'B1H2'),
(359, 3, 1, 'H', 3, 'B1H3'),
(360, 3, 1, 'H', 4, 'B1H4'),
(361, 3, 1, 'H', 5, 'B1H5'),
(362, 3, 1, 'H', 6, 'B1H6'),
(363, 3, 1, 'H', 7, 'B1H7'),
(364, 3, 1, 'H', 8, 'B1H8'),
(365, 3, 1, 'I', 1, 'B1I1'),
(366, 3, 1, 'I', 2, 'B1I2'),
(367, 3, 1, 'I', 3, 'B1I3'),
(368, 3, 1, 'I', 4, 'B1I4'),
(369, 3, 1, 'I', 5, 'B1I5'),
(370, 3, 1, 'I', 6, 'B1I6'),
(371, 3, 1, 'I', 7, 'B1I7'),
(372, 3, 1, 'I', 8, 'B1I8'),
(373, 3, 1, 'J', 1, 'B1J1'),
(374, 3, 1, 'J', 2, 'B1J2'),
(375, 3, 1, 'J', 3, 'B1J3'),
(376, 3, 1, 'J', 4, 'B1J4'),
(377, 3, 1, 'J', 5, 'B1J5'),
(378, 3, 1, 'J', 6, 'B1J6'),
(379, 3, 1, 'J', 7, 'B1J7'),
(380, 3, 1, 'J', 8, 'B1J8'),
(381, 3, 2, 'A', 1, 'B2A1'),
(382, 3, 2, 'A', 2, 'B2A2'),
(383, 3, 2, 'A', 3, 'B2A3'),
(384, 3, 2, 'A', 4, 'B2A4'),
(385, 3, 2, 'A', 5, 'B2A5'),
(386, 3, 2, 'A', 6, 'B2A6'),
(387, 3, 2, 'A', 7, 'B2A7'),
(388, 3, 2, 'A', 8, 'B2A8'),
(389, 3, 2, 'B', 1, 'B2B1'),
(390, 3, 2, 'B', 2, 'B2B2'),
(391, 3, 2, 'B', 3, 'B2B3'),
(392, 3, 2, 'B', 4, 'B2B4'),
(393, 3, 2, 'B', 5, 'B2B5'),
(394, 3, 2, 'B', 6, 'B2B6'),
(395, 3, 2, 'B', 7, 'B2B7'),
(396, 3, 2, 'B', 8, 'B2B8'),
(397, 3, 2, 'C', 1, 'B2C1'),
(398, 3, 2, 'C', 2, 'B2C2'),
(399, 3, 2, 'C', 3, 'B2C3'),
(400, 3, 2, 'C', 4, 'B2C4'),
(401, 3, 2, 'C', 5, 'B2C5'),
(402, 3, 2, 'C', 6, 'B2C6'),
(403, 3, 2, 'C', 7, 'B2C7'),
(404, 3, 2, 'C', 8, 'B2C8'),
(405, 3, 2, 'D', 1, 'B2D1'),
(406, 3, 2, 'D', 2, 'B2D2'),
(407, 3, 2, 'D', 3, 'B2D3'),
(408, 3, 2, 'D', 4, 'B2D4'),
(409, 3, 2, 'D', 5, 'B2D5'),
(410, 3, 2, 'D', 6, 'B2D6'),
(411, 3, 2, 'D', 7, 'B2D7'),
(412, 3, 2, 'D', 8, 'B2D8'),
(413, 3, 2, 'E', 1, 'B2E1'),
(414, 3, 2, 'E', 2, 'B2E2'),
(415, 3, 2, 'E', 3, 'B2E3'),
(416, 3, 2, 'E', 4, 'B2E4'),
(417, 3, 2, 'E', 5, 'B2E5'),
(418, 3, 2, 'E', 6, 'B2E6'),
(419, 3, 2, 'E', 7, 'B2E7'),
(420, 3, 2, 'E', 8, 'B2E8'),
(421, 3, 2, 'F', 1, 'B2F1'),
(422, 3, 2, 'F', 2, 'B2F2'),
(423, 3, 2, 'F', 3, 'B2F3'),
(424, 3, 2, 'F', 4, 'B2F4'),
(425, 3, 2, 'F', 5, 'B2F5'),
(426, 3, 2, 'F', 6, 'B2F6'),
(427, 3, 2, 'F', 7, 'B2F7'),
(428, 3, 2, 'F', 8, 'B2F8'),
(429, 3, 2, 'G', 1, 'B2G1'),
(430, 3, 2, 'G', 2, 'B2G2'),
(431, 3, 2, 'G', 3, 'B2G3'),
(432, 3, 2, 'G', 4, 'B2G4'),
(433, 3, 2, 'G', 5, 'B2G5'),
(434, 3, 2, 'G', 6, 'B2G6'),
(435, 3, 2, 'G', 7, 'B2G7'),
(436, 3, 2, 'G', 8, 'B2G8'),
(437, 3, 2, 'H', 1, 'B2H1'),
(438, 3, 2, 'H', 2, 'B2H2'),
(439, 3, 2, 'H', 3, 'B2H3'),
(440, 3, 2, 'H', 4, 'B2H4'),
(441, 3, 2, 'H', 5, 'B2H5'),
(442, 3, 2, 'H', 6, 'B2H6'),
(443, 3, 2, 'H', 7, 'B2H7'),
(444, 3, 2, 'H', 8, 'B2H8'),
(445, 3, 2, 'I', 1, 'B2I1'),
(446, 3, 2, 'I', 2, 'B2I2'),
(447, 3, 2, 'I', 3, 'B2I3'),
(448, 3, 2, 'I', 4, 'B2I4'),
(449, 3, 2, 'I', 5, 'B2I5'),
(450, 3, 2, 'I', 6, 'B2I6'),
(451, 3, 2, 'I', 7, 'B2I7'),
(452, 3, 2, 'I', 8, 'B2I8'),
(453, 3, 2, 'J', 1, 'B2J1'),
(454, 3, 2, 'J', 2, 'B2J2'),
(455, 3, 2, 'J', 3, 'B2J3'),
(456, 3, 2, 'J', 4, 'B2J4'),
(457, 3, 2, 'J', 5, 'B2J5'),
(458, 3, 2, 'J', 6, 'B2J6'),
(459, 3, 2, 'J', 7, 'B2J7'),
(460, 3, 2, 'J', 8, 'B2J8'),
(461, 4, 1, 'A', 1, 'B1A1'),
(462, 4, 1, 'A', 2, 'B1A2'),
(463, 4, 1, 'A', 3, 'B1A3'),
(464, 4, 1, 'A', 4, 'B1A4'),
(465, 4, 1, 'A', 5, 'B1A5'),
(466, 4, 1, 'B', 1, 'B1B1'),
(467, 4, 1, 'B', 2, 'B1B2'),
(468, 4, 1, 'B', 3, 'B1B3'),
(469, 4, 1, 'B', 4, 'B1B4'),
(470, 4, 1, 'B', 5, 'B1B5'),
(471, 4, 1, 'C', 1, 'B1C1'),
(472, 4, 1, 'C', 2, 'B1C2'),
(473, 4, 1, 'C', 3, 'B1C3'),
(474, 4, 1, 'C', 4, 'B1C4'),
(475, 4, 1, 'C', 5, 'B1C5'),
(476, 4, 1, 'D', 1, 'B1D1'),
(477, 4, 1, 'D', 2, 'B1D2'),
(478, 4, 1, 'D', 3, 'B1D3'),
(479, 4, 1, 'D', 4, 'B1D4'),
(480, 4, 1, 'D', 5, 'B1D5'),
(481, 4, 1, 'E', 1, 'B1E1'),
(482, 4, 1, 'E', 2, 'B1E2'),
(483, 4, 1, 'E', 3, 'B1E3'),
(484, 4, 1, 'E', 4, 'B1E4'),
(485, 4, 1, 'E', 5, 'B1E5'),
(486, 4, 2, 'A', 1, 'B2A1'),
(487, 4, 2, 'A', 2, 'B2A2'),
(488, 4, 2, 'A', 3, 'B2A3'),
(489, 4, 2, 'A', 4, 'B2A4'),
(490, 4, 2, 'A', 5, 'B2A5'),
(491, 4, 2, 'B', 1, 'B2B1'),
(492, 4, 2, 'B', 2, 'B2B2'),
(493, 4, 2, 'B', 3, 'B2B3'),
(494, 4, 2, 'B', 4, 'B2B4'),
(495, 4, 2, 'B', 5, 'B2B5'),
(496, 4, 2, 'C', 1, 'B2C1'),
(497, 4, 2, 'C', 2, 'B2C2'),
(498, 4, 2, 'C', 3, 'B2C3'),
(499, 4, 2, 'C', 4, 'B2C4'),
(500, 4, 2, 'C', 5, 'B2C5'),
(501, 4, 2, 'D', 1, 'B2D1'),
(502, 4, 2, 'D', 2, 'B2D2'),
(503, 4, 2, 'D', 3, 'B2D3'),
(504, 4, 2, 'D', 4, 'B2D4'),
(505, 4, 2, 'D', 5, 'B2D5'),
(506, 4, 2, 'E', 1, 'B2E1'),
(507, 4, 2, 'E', 2, 'B2E2'),
(508, 4, 2, 'E', 3, 'B2E3'),
(509, 4, 2, 'E', 4, 'B2E4'),
(510, 4, 2, 'E', 5, 'B2E5');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tickets`
--

CREATE TABLE `tickets` (
  `id_ticket` int(11) NOT NULL,
  `id_funcion` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_silla` int(11) NOT NULL,
  `id_descuento` int(11) DEFAULT NULL,
  `fecha_compra` datetime NOT NULL DEFAULT current_timestamp(),
  `precio_base` decimal(10,2) NOT NULL,
  `precio_final` decimal(10,2) NOT NULL,
  `estado` enum('COMPRADO','CANCELADO') DEFAULT 'COMPRADO',
  `codigo_ticket` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `tickets`
--

INSERT INTO `tickets` (`id_ticket`, `id_funcion`, `id_usuario`, `id_silla`, `id_descuento`, `fecha_compra`, `precio_base`, `precio_final`, `estado`, `codigo_ticket`) VALUES
(1, 1, 2, 2, NULL, '2025-11-16 20:37:57', 18000.00, 18000.00, 'COMPRADO', 'TMI2H6FAT1QDSRW'),
(2, 1, 2, 6, NULL, '2025-11-16 20:38:25', 18000.00, 18000.00, 'COMPRADO', 'TMI2H70ZQCISL8F'),
(3, 1, 2, 5, NULL, '2025-11-16 21:47:03', 18000.00, 18000.00, 'COMPRADO', 'TMI2JNAJHW5FZ0O'),
(4, 1, 2, 8, NULL, '2025-11-16 21:47:03', 18000.00, 18000.00, 'COMPRADO', 'TMI2JNAJKWKX5X6'),
(5, 1, 2, 7, NULL, '2025-11-16 21:47:03', 18000.00, 18000.00, 'COMPRADO', 'TMI2JNAJQZLGE4Z'),
(6, 1, 2, 13, NULL, '2025-11-16 21:58:26', 18000.00, 18000.00, 'COMPRADO', 'TMI2K1WT07P20EX'),
(7, 1, 2, 14, NULL, '2025-11-16 21:58:26', 18000.00, 18000.00, 'COMPRADO', 'TMI2K1WT6STC6WV'),
(8, 1, 2, 15, NULL, '2025-11-16 21:58:26', 18000.00, 18000.00, 'COMPRADO', 'TMI2K1WT82E7GE8'),
(9, 3, 2, 261, NULL, '2025-11-17 00:19:33', 18000.00, 18000.00, 'COMPRADO', 'TMI2P3E7RQR4M3Y'),
(10, 3, 2, 262, NULL, '2025-11-17 00:19:33', 18000.00, 18000.00, 'COMPRADO', 'TMI2P3E7UZOO0HY'),
(11, 3, 2, 263, NULL, '2025-11-17 00:19:33', 18000.00, 18000.00, 'COMPRADO', 'TMI2P3E7WORIO5C'),
(12, 3, 2, 264, NULL, '2025-11-17 00:49:30', 18000.00, 18000.00, 'COMPRADO', 'TMI2Q5WMENZJFKM'),
(13, 3, 2, 265, NULL, '2025-11-17 00:49:30', 18000.00, 18000.00, 'COMPRADO', 'TMI2Q5WMLGGAOWP'),
(14, 3, 2, 266, NULL, '2025-11-17 00:49:30', 18000.00, 18000.00, 'COMPRADO', 'TMI2Q5WMOMW61EN'),
(15, 4, 1, 266, NULL, '2025-11-17 14:29:35', 18000.00, 18000.00, 'COMPRADO', 'TMI3JGJIX1TGWW5'),
(16, 4, 1, 267, NULL, '2025-11-17 14:29:35', 18000.00, 18000.00, 'COMPRADO', 'TMI3JGJJ1BVBL73'),
(17, 4, 1, 268, NULL, '2025-11-17 14:29:35', 18000.00, 18000.00, 'COMPRADO', 'TMI3JGJJ2WVI2WA'),
(18, 1, 4, 10, NULL, '2025-11-17 15:50:46', 18000.00, 18000.00, 'COMPRADO', 'TMI3MCYI2XMIIND'),
(19, 1, 4, 11, NULL, '2025-11-17 15:50:46', 18000.00, 18000.00, 'COMPRADO', 'TMI3MCYI4O3FNLT'),
(20, 1, 4, 12, NULL, '2025-11-17 15:50:46', 18000.00, 18000.00, 'COMPRADO', 'TMI3MCYI6EP7N76'),
(21, 1, 5, 251, NULL, '2025-11-19 16:23:00', 18000.00, 18000.00, 'COMPRADO', 'TMI6IE3WFN2RQGO'),
(22, 1, 5, 253, NULL, '2025-11-19 16:23:00', 18000.00, 18000.00, 'COMPRADO', 'TMI6IE3WFNIRM2U'),
(23, 1, 5, 252, NULL, '2025-11-19 16:23:00', 18000.00, 18000.00, 'COMPRADO', 'TMI6IE3WFJF46MI'),
(24, 1, 5, 127, NULL, '2025-11-19 16:33:26', 18000.00, 18000.00, 'COMPRADO', 'TMI6IRJ8OLIHYUK'),
(25, 1, 5, 125, NULL, '2025-11-19 16:39:31', 18000.00, 18000.00, 'COMPRADO', 'TMI6IZC8O8U8OM7'),
(26, 1, 5, 124, NULL, '2025-11-19 16:39:31', 18000.00, 18000.00, 'COMPRADO', 'TMI6IZC8OXCFZDQ'),
(27, 1, 5, 126, NULL, '2025-11-19 16:39:31', 18000.00, 18000.00, 'COMPRADO', 'TMI6IZC8OSHFTXM'),
(28, 1, 5, 128, NULL, '2025-11-19 16:54:15', 18000.00, 18000.00, 'COMPRADO', 'TMI6JIAPFYUFYM9'),
(29, 1, 5, 123, NULL, '2025-11-19 17:52:46', 18000.00, 18000.00, 'COMPRADO', 'TMI6LLJR1ZFHOKR'),
(30, 1, 5, 129, NULL, '2025-11-19 18:48:58', 18000.00, 18000.00, 'COMPRADO', 'TMI6NLTFVDPJISN'),
(31, 1, 5, 122, NULL, '2025-11-19 19:04:43', 18000.00, 18000.00, 'COMPRADO', 'TMI6O62EUPX1L4R'),
(32, 1, 5, 121, NULL, '2025-11-19 19:27:18', 18000.00, 18000.00, 'COMPRADO', 'TMI6OZ4EWY15JP7'),
(33, 1, 5, 130, NULL, '2025-11-19 19:33:14', 18000.00, 18000.00, 'COMPRADO', 'TMI6P6RBQI6BASD'),
(34, 4, 5, 274, NULL, '2025-11-19 19:33:31', 18000.00, 18000.00, 'COMPRADO', 'TMI6P746MQNR2NP'),
(35, 4, 5, 262, NULL, '2025-11-19 20:40:09', 18000.00, 18000.00, 'COMPRADO', 'TMI6RKSLIFDI10I'),
(36, 4, 2, 278, NULL, '2025-11-19 20:45:10', 18000.00, 18000.00, 'COMPRADO', 'TMI6RR9BK7FG4MM'),
(37, 4, 2, 291, NULL, '2025-11-19 20:46:43', 18000.00, 18000.00, 'COMPRADO', 'TMI6RT90FH6H09L'),
(38, 1, 2, 254, NULL, '2025-11-19 21:02:28', 18000.00, 18000.00, 'COMPRADO', 'TMI6SDIFLJGNW4T'),
(39, 1, 2, 255, NULL, '2025-11-19 21:09:46', 18000.00, 18000.00, 'COMPRADO', 'TMI6SMVSZI3SSN4'),
(40, 1, 2, 256, NULL, '2025-11-19 21:14:27', 18000.00, 18000.00, 'COMPRADO', 'TMI6SSWZEOCLQVY'),
(41, 1, 2, 257, NULL, '2025-11-19 21:35:42', 18000.00, 18000.00, 'COMPRADO', '#16O07C1RXD'),
(42, 1, 2, 258, NULL, '2025-11-19 21:42:49', 18000.00, 14400.00, 'COMPRADO', '#BKX3Z77GSF'),
(43, 1, 4, 259, NULL, '2025-11-19 21:43:16', 18000.00, 18000.00, 'COMPRADO', '#ZVHEPWSA3U'),
(44, 4, 7, 296, NULL, '2025-11-19 22:39:06', 18000.00, 18000.00, 'COMPRADO', '#MJYSE20DPU'),
(45, 1, 7, 260, NULL, '2025-11-19 22:39:37', 18000.00, 14400.00, 'COMPRADO', '#A66R52HPS0'),
(46, 6, 1, 485, NULL, '2025-11-20 00:15:03', 15000.00, 15000.00, 'COMPRADO', '#26MNCMKOBF'),
(47, 4, 8, 282, NULL, '2025-11-20 00:26:23', 18000.00, 18000.00, 'COMPRADO', '#PR8Y2J1ZLG'),
(48, 4, 8, 283, NULL, '2025-11-20 00:26:23', 18000.00, 18000.00, 'COMPRADO', '#YLTG2R682X'),
(49, 1, 8, 241, NULL, '2025-11-20 00:26:59', 18000.00, 18000.00, 'COMPRADO', '#XX19K4UONA'),
(50, 5, 8, 374, NULL, '2025-11-20 00:27:28', 15000.00, 12000.00, 'COMPRADO', '#GF3S4IQ370'),
(51, 5, 8, 373, NULL, '2025-11-20 00:27:28', 15000.00, 12000.00, 'COMPRADO', '#RXP4PK8N88');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(100) NOT NULL,
  `id_rol` int(11) NOT NULL,
  `es_vip` tinyint(1) DEFAULT 0,
  `estado` tinyint(1) DEFAULT 1,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NULL DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id_usuario`, `nombre`, `email`, `password`, `id_rol`, `es_vip`, `estado`, `creado_en`, `actualizado_en`) VALUES
(1, 'Admin', 'admin@cine.com', '1234', 1, 0, 1, '2025-11-16 23:13:24', NULL),
(2, 'Cliente 1', 'cliente1@cine.com', '1234', 3, 1, 1, '2025-11-16 23:30:34', '2025-11-20 01:46:19'),
(3, 'Cajero 1', 'cajero1@cine.com', '1234', 2, 0, 1, '2025-11-16 23:32:34', NULL),
(4, 'Cliente 2', 'cliente2@cine.com', '1234', 3, 0, 1, '2025-11-17 02:52:16', NULL),
(5, 'Cliente3', 'cliente3@cine.com', '1234', 3, 1, 1, '2025-11-19 15:53:26', '2025-11-19 23:48:28'),
(6, 'Cajero2', 'cajero2@cine.com', '1234', 2, 0, 1, '2025-11-20 03:23:15', NULL),
(7, 'cliente4', 'cajero4@cine.com', '1234', 3, 1, 1, '2025-11-20 03:38:00', '2025-11-20 03:39:21'),
(8, 'Cliente', 'cliente@correo.com', '1234', 3, 1, 1, '2025-11-20 05:25:44', '2025-11-20 05:27:03');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `descuentos`
--
ALTER TABLE `descuentos`
  ADD PRIMARY KEY (`id_descuento`);

--
-- Indices de la tabla `funciones`
--
ALTER TABLE `funciones`
  ADD PRIMARY KEY (`id_funcion`),
  ADD KEY `fk_funciones_peliculas` (`id_pelicula`),
  ADD KEY `fk_funciones_salas` (`id_sala`);

--
-- Indices de la tabla `loc_sistema`
--
ALTER TABLE `loc_sistema`
  ADD PRIMARY KEY (`id_loc`),
  ADD KEY `fk_loc_usuarios` (`id_usuario`);

--
-- Indices de la tabla `peliculas`
--
ALTER TABLE `peliculas`
  ADD PRIMARY KEY (`id_pelicula`);

--
-- Indices de la tabla `reservas`
--
ALTER TABLE `reservas`
  ADD PRIMARY KEY (`id_reserva`),
  ADD KEY `fk_reservas_funciones` (`id_funcion`),
  ADD KEY `fk_reservas_usuarios` (`id_usuario`),
  ADD KEY `fk_reservas_sillas` (`id_silla`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id_rol`),
  ADD UNIQUE KEY `nombre` (`nombre`);

--
-- Indices de la tabla `salas`
--
ALTER TABLE `salas`
  ADD PRIMARY KEY (`id_sala`);

--
-- Indices de la tabla `sillas`
--
ALTER TABLE `sillas`
  ADD PRIMARY KEY (`id_silla`),
  ADD UNIQUE KEY `uk_silla_sala` (`id_sala`,`bloque`,`fila`,`numero`);

--
-- Indices de la tabla `tickets`
--
ALTER TABLE `tickets`
  ADD PRIMARY KEY (`id_ticket`),
  ADD UNIQUE KEY `codigo_ticket` (`codigo_ticket`),
  ADD KEY `fk_tickets_funciones` (`id_funcion`),
  ADD KEY `fk_tickets_usuarios` (`id_usuario`),
  ADD KEY `fk_tickets_sillas` (`id_silla`),
  ADD KEY `fk_tickets_descuentos` (`id_descuento`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `fk_usuarios_roles` (`id_rol`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `descuentos`
--
ALTER TABLE `descuentos`
  MODIFY `id_descuento` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `funciones`
--
ALTER TABLE `funciones`
  MODIFY `id_funcion` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `loc_sistema`
--
ALTER TABLE `loc_sistema`
  MODIFY `id_loc` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=106;

--
-- AUTO_INCREMENT de la tabla `peliculas`
--
ALTER TABLE `peliculas`
  MODIFY `id_pelicula` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `reservas`
--
ALTER TABLE `reservas`
  MODIFY `id_reserva` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=47;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id_rol` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `salas`
--
ALTER TABLE `salas`
  MODIFY `id_sala` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `sillas`
--
ALTER TABLE `sillas`
  MODIFY `id_silla` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=511;

--
-- AUTO_INCREMENT de la tabla `tickets`
--
ALTER TABLE `tickets`
  MODIFY `id_ticket` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `funciones`
--
ALTER TABLE `funciones`
  ADD CONSTRAINT `fk_funciones_peliculas` FOREIGN KEY (`id_pelicula`) REFERENCES `peliculas` (`id_pelicula`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_funciones_salas` FOREIGN KEY (`id_sala`) REFERENCES `salas` (`id_sala`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `loc_sistema`
--
ALTER TABLE `loc_sistema`
  ADD CONSTRAINT `fk_loc_usuarios` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `reservas`
--
ALTER TABLE `reservas`
  ADD CONSTRAINT `fk_reservas_funciones` FOREIGN KEY (`id_funcion`) REFERENCES `funciones` (`id_funcion`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reservas_sillas` FOREIGN KEY (`id_silla`) REFERENCES `sillas` (`id_silla`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reservas_usuarios` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `sillas`
--
ALTER TABLE `sillas`
  ADD CONSTRAINT `fk_sillas_salas` FOREIGN KEY (`id_sala`) REFERENCES `salas` (`id_sala`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `tickets`
--
ALTER TABLE `tickets`
  ADD CONSTRAINT `fk_tickets_descuentos` FOREIGN KEY (`id_descuento`) REFERENCES `descuentos` (`id_descuento`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_tickets_funciones` FOREIGN KEY (`id_funcion`) REFERENCES `funciones` (`id_funcion`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_tickets_sillas` FOREIGN KEY (`id_silla`) REFERENCES `sillas` (`id_silla`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_tickets_usuarios` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `fk_usuarios_roles` FOREIGN KEY (`id_rol`) REFERENCES `roles` (`id_rol`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
