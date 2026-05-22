<?php
// api.php - API Backend para Tienda Naturales
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

// Si es una petición OPTIONS (preflight), responder inmediatamente
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Configuración de la base de datos
$host = 'localhost';
$dbname = 'tienda_naturales';
$username = 'root';
$password = '';

// Intentar conexión con mejor manejo de errores
$pdo = null;
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Error de conexión a la base de datos',
        'message' => $e->getMessage(),
        'host' => $host,
        'database' => $dbname,
        'user' => $username
    ]);
    exit;
}

// Obtener el método HTTP y la acción
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);
$action = isset($_GET['action']) ? $_GET['action'] : '';

// Log para debugging
error_log("API Request - Method: $method, Action: $action");

// ========== RUTAS DE LA API ==========

// REGISTRO DE USUARIO
if ($method === 'POST' && $action === 'registrar') {
    try {
        $nombre = trim($input['nombre'] ?? '');
        $usuario = trim($input['usuario'] ?? '');
        $password = $input['password'] ?? '';
        $cedula = trim($input['cedula'] ?? '');
        
        if (empty($nombre) || empty($usuario) || empty($password) || empty($cedula)) {
            echo json_encode(['success' => false, 'message' => 'Todos los campos son requeridos']);
            exit;
        }
        
        // Verificar si el usuario ya existe
        $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE usuario = ? OR cedula = ?");
        $stmt->execute([$usuario, $cedula]);
        
        if ($stmt->fetch()) {
            echo json_encode(['success' => false, 'message' => 'El usuario o cédula ya están registrados']);
            exit;
        }
        
        // Insertar nuevo usuario
        $stmt = $pdo->prepare("INSERT INTO usuarios (nombre, usuario, password, cedula) VALUES (?, ?, ?, ?)");
        
        if ($stmt->execute([$nombre, $usuario, $password, $cedula])) {
            echo json_encode(['success' => true, 'message' => 'Usuario registrado exitosamente']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error al registrar usuario']);
        }
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit;
}

// LOGIN
if ($method === 'POST' && $action === 'login') {
    try {
        $usuario = trim($input['usuario'] ?? '');
        $password = $input['password'] ?? '';
        
        if (empty($usuario) || empty($password)) {
            echo json_encode(['success' => false, 'message' => 'Usuario y contraseña requeridos']);
            exit;
        }
        
        $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE usuario = ? AND password = ?");
        $stmt->execute([$usuario, $password]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            echo json_encode([
                'success' => true,
                'usuario' => [
                    'id' => $user['id'],
                    'nombre' => $user['nombre'],
                    'usuario' => $user['usuario']
                ]
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Usuario o contraseña incorrectos']);
        }
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit;
}

// BUSCAR CUENTA POR CÉDULA
if ($method === 'POST' && $action === 'buscar_cuenta') {
    try {
        $cedula = trim($input['cedula'] ?? '');
        
        if (empty($cedula)) {
            echo json_encode(['success' => false, 'message' => 'Cédula requerida']);
            exit;
        }
        
        $stmt = $pdo->prepare("SELECT id, nombre, usuario, password FROM usuarios WHERE cedula = ?");
        $stmt->execute([$cedula]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            echo json_encode([
                'success' => true,
                'usuario' => [
                    'id' => $user['id'],
                    'nombre' => $user['nombre'],
                    'usuario' => $user['usuario'],
                    'password' => $user['password']
                ]
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'No se encontró cuenta con esa cédula']);
        }
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit;
}

// CAMBIAR CONTRASEÑA
if ($method === 'POST' && $action === 'cambiar_password') {
    try {
        $cedula = trim($input['cedula'] ?? '');
        $nuevaPassword = $input['nueva_password'] ?? '';
        
        if (empty($cedula) || empty($nuevaPassword)) {
            echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
            exit;
        }
        
        $stmt = $pdo->prepare("UPDATE usuarios SET password = ? WHERE cedula = ?");
        
        if ($stmt->execute([$nuevaPassword, $cedula])) {
            echo json_encode(['success' => true, 'message' => 'Contraseña actualizada exitosamente']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error al actualizar contraseña']);
        }
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit;
}

// ELIMINAR CUENTA
if ($method === 'POST' && $action === 'eliminar_cuenta') {
    try {
        $usuario_id = $input['usuario_id'] ?? 0;
        
        if (empty($usuario_id)) {
            echo json_encode(['success' => false, 'message' => 'ID de usuario requerido']);
            exit;
        }
        
        $stmt = $pdo->prepare("DELETE FROM usuarios WHERE id = ?");
        
        if ($stmt->execute([$usuario_id])) {
            echo json_encode(['success' => true, 'message' => 'Cuenta eliminada exitosamente']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error al eliminar cuenta']);
        }
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit;
}

// OBTENER PRODUCTOS
if ($method === 'GET' && $action === 'productos') {
    try {
        $categoria = $_GET['categoria'] ?? 'normal';
        
        $stmt = $pdo->prepare("SELECT * FROM productos WHERE categoria = ?");
        $stmt->execute([$categoria]);
        $productos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode(['success' => true, 'productos' => $productos]);
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit;
}

// AGREGAR AL CARRITO
if ($method === 'POST' && $action === 'agregar_carrito') {
    try {
        $usuario_id = $input['usuario_id'] ?? 0;
        $producto_nombre = $input['producto_nombre'] ?? '';
        $producto_precio = $input['producto_precio'] ?? 0;
        
        if (empty($usuario_id) || empty($producto_nombre)) {
            echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
            exit;
        }
        
        $stmt = $pdo->prepare("INSERT INTO carritos (usuario_id, producto_nombre, producto_precio) VALUES (?, ?, ?)");
        
        if ($stmt->execute([$usuario_id, $producto_nombre, $producto_precio])) {
            echo json_encode(['success' => true, 'message' => 'Producto agregado al carrito']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error al agregar producto']);
        }
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit;
}

// OBTENER CARRITO
if ($method === 'GET' && $action === 'obtener_carrito') {
    try {
        $usuario_id = $_GET['usuario_id'] ?? 0;
        
        if (empty($usuario_id)) {
            echo json_encode(['success' => false, 'message' => 'ID de usuario requerido']);
            exit;
        }
        
        $stmt = $pdo->prepare("SELECT * FROM carritos WHERE usuario_id = ?");
        $stmt->execute([$usuario_id]);
        $carrito = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode(['success' => true, 'carrito' => $carrito]);
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit;
}

// ELIMINAR DEL CARRITO
if ($method === 'POST' && $action === 'eliminar_carrito') {
    try {
        $carrito_id = $input['carrito_id'] ?? 0;
        
        if (empty($carrito_id)) {
            echo json_encode(['success' => false, 'message' => 'ID de carrito requerido']);
            exit;
        }
        
        $stmt = $pdo->prepare("DELETE FROM carritos WHERE id = ?");
        
        if ($stmt->execute([$carrito_id])) {
            echo json_encode(['success' => true, 'message' => 'Producto eliminado del carrito']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error al eliminar producto']);
        }
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit;
}

// FINALIZAR COMPRA
if ($method === 'POST' && $action === 'finalizar_compra') {
    try {
        $usuario_id = $input['usuario_id'] ?? 0;
        
        if (empty($usuario_id)) {
            echo json_encode(['success' => false, 'message' => 'ID de usuario requerido']);
            exit;
        }
        
        $pdo->beginTransaction();
        
        // Obtener items del carrito
        $stmt = $pdo->prepare("SELECT * FROM carritos WHERE usuario_id = ?");
        $stmt->execute([$usuario_id]);
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        if (count($items) === 0) {
            $pdo->rollBack();
            echo json_encode(['success' => false, 'message' => 'Carrito vacío']);
            exit;
        }
        
        // Calcular total
        $total = 0;
        foreach ($items as $item) {
            $total += $item['producto_precio'];
        }
        
        // Crear compra
        $stmt = $pdo->prepare("INSERT INTO compras (usuario_id, total) VALUES (?, ?)");
        $stmt->execute([$usuario_id, $total]);
        $compra_id = $pdo->lastInsertId();
        
        // Guardar detalles
        $stmt = $pdo->prepare("INSERT INTO detalle_compras (compra_id, producto_nombre, producto_precio) VALUES (?, ?, ?)");
        foreach ($items as $item) {
            $stmt->execute([$compra_id, $item['producto_nombre'], $item['producto_precio']]);
        }
        
        // Limpiar carrito
        $stmt = $pdo->prepare("DELETE FROM carritos WHERE usuario_id = ?");
        $stmt->execute([$usuario_id]);
        
        $pdo->commit();
        echo json_encode(['success' => true, 'message' => 'Compra realizada exitosamente', 'total' => $total]);
    } catch (Exception $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        echo json_encode(['success' => false, 'message' => 'Error al procesar compra: ' . $e->getMessage()]);
    }
    exit;
}

// TEST DE CONEXIÓN
if ($method === 'GET' && $action === 'test') {
    echo json_encode([
        'success' => true,
        'message' => 'API funcionando correctamente',
        'database' => $dbname,
        'host' => $host
    ]);
    exit;
}

// Ruta no encontrada
http_response_code(404);
echo json_encode(['error' => 'Ruta no encontrada', 'action' => $action, 'method' => $method]);
?>