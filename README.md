# 📋 Instrucciones de Instalación - Tienda Naturales

## Requisitos Previos
- XAMPP instalado y funcionando
- Navegador web moderno (Chrome, Firefox, Edge)

---

## 🔧 Pasos de Instalación

### 1. Crear la Base de Datos

1. Abre **phpMyAdmin** en tu navegador:
   ```
   http://localhost/phpmyadmin
   ```

2. En phpMyAdmin:
   - Haz clic en la pestaña **"SQL"**
   - Copia y pega todo el contenido del archivo `database.sql`
   - Haz clic en **"Continuar"** o **"Ejecutar"**

Esto creará:
- La base de datos `tienda_naturales`
- Todas las tablas necesarias (usuarios, productos, carritos, compras)
- Los productos predeterminados

---

### 2. Configurar los Archivos del Proyecto

1. Abre la carpeta de XAMPP:
   ```
   C:\xampp\htdocs\
   ```

2. Crea una carpeta llamada `tienda-naturales`

3. Copia estos archivos dentro de la carpeta:
   - `index.html`
   - `style.css`
   - `script.js`
   - `api.php`
   - `config.php` (opcional)

4. Crea la carpeta `img` dentro de `tienda-naturales` y coloca las imágenes de productos

---

### 3. Verificar la Configuración de la API

Abre el archivo `script.js` y verifica que la URL de la API sea correcta:

```javascript
const API_URL = 'http://localhost/tienda-naturales/api.php';
```

Si tu carpeta tiene otro nombre, cambia `tienda-naturales` por el nombre correcto.

---

### 4. Iniciar XAMPP

1. Abre el **Panel de Control de XAMPP**
2. Inicia los módulos:
   - ✅ **Apache** (servidor web)
   - ✅ **MySQL** (base de datos)

---

### 5. Acceder a la Aplicación

Abre tu navegador y visita:
```
http://localhost/tienda-naturales/index.html
```

---

## 🧪 Probar la Aplicación

### Crear un Usuario de Prueba:
1. Haz clic en **"Crear usuario"**
2. Completa el formulario:
   - Nombre: Juan Pérez
   - Usuario: juan
   - Contraseña: 1234
   - Cédula: 123456789
3. Haz clic en **"Registrarse"**

### Iniciar Sesión:
1. Usuario: `juan`
2. Contraseña: `1234`
3. Haz clic en **"Ingresar"**

---

## 📊 Estructura de la Base de Datos

### Tabla `usuarios`
- `id` - Identificador único
- `nombre` - Nombre completo
- `usuario` - Nombre de usuario (único)
- `password` - Contraseña
- `cedula` - Número de cédula (único)
- `fecha_registro` - Fecha de registro

### Tabla `productos`
- `id` - Identificador único
- `nombre` - Nombre del producto
- `precio` - Precio del producto
- `imagen` - Ruta de la imagen
- `categoria` - 'normal' u 'oferta'
- `descuento` - Porcentaje de descuento

### Tabla `carritos`
- `id` - Identificador único
- `usuario_id` - ID del usuario (relación)
- `producto_nombre` - Nombre del producto
- `producto_precio` - Precio del producto
- `fecha_agregado` - Fecha de agregado

### Tabla `compras`
- `id` - Identificador único
- `usuario_id` - ID del usuario (relación)
- `total` - Total de la compra
- `fecha_compra` - Fecha de la compra

### Tabla `detalle_compras`
- `id` - Identificador único
- `compra_id` - ID de la compra (relación)
- `producto_nombre` - Nombre del producto
- `producto_precio` - Precio del producto

---

## 🔍 Verificar en phpMyAdmin

Puedes verificar que todo funciona correctamente:

1. Abre phpMyAdmin: `http://localhost/phpmyadmin`
2. Selecciona la base de datos `tienda_naturales`
3. Explora las tablas:
   - Haz clic en cualquier tabla
   - Haz clic en "Examinar" para ver los datos

---

## 🚨 Solución de Problemas

### Error: "No se puede conectar a la base de datos"
- Verifica que MySQL esté ejecutándose en XAMPP
- Verifica que el nombre de la base de datos sea correcto: `tienda_naturales`
- Verifica las credenciales en `api.php`:
  ```php
  $username = 'root';
  $password = ''; // Vacío por defecto en XAMPP
  ```

### Error: "Ruta no encontrada" o error 404
- Verifica que la URL en `script.js` sea correcta
- Verifica que Apache esté ejecutándose
- Verifica que los archivos estén en la carpeta correcta

### Las imágenes no se cargan
- Verifica que la carpeta `img` exista
- Verifica que las imágenes tengan los nombres correctos
- Verifica las rutas en el HTML

---

## 🎯 Características Implementadas

✅ **Registro de usuarios** - Almacenado en base de datos
✅ **Inicio de sesión** - Validación contra base de datos
✅ **Recuperación de contraseña** - Por número de cédula
✅ **Cambio de contraseña** - Actualización en base de datos
✅ **Eliminación de cuenta** - Eliminación completa de datos
✅ **Carrito de compras** - Persistente en base de datos por usuario
✅ **Finalizar compra** - Registro de transacciones
✅ **Historial de compras** - Almacenado en base de datos

---

## 📞 Soporte

Si tienes problemas con la instalación:
1. Verifica que XAMPP esté correctamente instalado
2. Verifica que Apache y MySQL estén ejecutándose
3. Revisa la consola del navegador (F12) para errores de JavaScript
4. Revisa los logs de error de Apache en XAMPP

---

## 🔐 Seguridad (Nota Importante)

⚠️ **Esta implementación es para desarrollo/aprendizaje:**
- Las contraseñas se almacenan en texto plano
- No hay validación de entrada avanzada
- No hay protección CSRF

**Para producción, deberías:**
- Usar `password_hash()` y `password_verify()` para contraseñas
- Implementar validación y sanitización de datos
- Agregar protección CSRF y XSS
- Usar HTTPS
- Implementar rate limiting
- Agregar tokens JWT o sesiones seguras
