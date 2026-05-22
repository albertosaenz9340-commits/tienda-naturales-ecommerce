// script.js - Versión con API PHP/MySQL
const API_URL = 'http://localhost/tienda-naturales/api.php';

document.addEventListener("DOMContentLoaded", () => {
  // Elementos de autenticación
  const pantallaAuth = document.getElementById("pantallaAuth");
  const interfazPrincipal = document.getElementById("interfazPrincipal");
  const nombreUsuarioDisplay = document.getElementById("nombreUsuario");

  // Elementos de la tienda
  const contenido = document.getElementById("contenidoPrincipal");
  const modal = document.getElementById("modalCarrito");
  const cerrarModal = document.getElementById("cerrarModal");
  const itemsCarrito = document.getElementById("itemsCarrito");
  const totalCarrito = document.getElementById("totalCarrito");
  const contadorCarrito = document.getElementById("contadorCarrito");
  const finalizarCompra = document.getElementById("finalizarCompra");

  let carrito = [];
  let usuarioActual = null;

  // ==== FUNCIONES API ====
  async function apiRequest(endpoint, method = 'GET', data = null) {
    try {
      const options = {
        method: method,
        headers: {
          'Content-Type': 'application/json'
        }
      };
      
      if (data) {
        options.body = JSON.stringify(data);
      }
      
      const response = await fetch(`${API_URL}?action=${endpoint}`, options);
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error en la petición:', error);
      return { success: false, message: 'Error de conexión' };
    }
  }

  // ==== FUNCIONES DE AUTENTICACIÓN (globales) ====
  window.mostrarFormulario = function(tipo) {
    document.getElementById("formLogin").style.display = "none";
    document.getElementById("formRegistro").style.display = "none";
    document.getElementById("formRecuperar").style.display = "none";

    if (tipo === "login") {
      document.getElementById("formLogin").style.display = "block";
    } else if (tipo === "registro") {
      document.getElementById("formRegistro").style.display = "block";
    } else if (tipo === "recuperar") {
      document.getElementById("formRecuperar").style.display = "block";
    }
  };

  // Eventos de teclado para Enter
  document.getElementById("loginUsuario").addEventListener("keypress", (e) => {
    if (e.key === "Enter") window.iniciarSesion();
  });
  document.getElementById("loginPassword").addEventListener("keypress", (e) => {
    if (e.key === "Enter") window.iniciarSesion();
  });
  document.getElementById("regCedula").addEventListener("keypress", (e) => {
    if (e.key === "Enter") window.registrarUsuario();
  });
  document.getElementById("recCedula").addEventListener("keypress", (e) => {
    if (e.key === "Enter") window.buscarCuenta();
  });

  window.registrarUsuario = async function() {
    const nombre = document.getElementById("regNombre").value.trim();
    const usuario = document.getElementById("regUsuario").value.trim();
    const password = document.getElementById("regPassword").value;
    const cedula = document.getElementById("regCedula").value.trim();

    if (!nombre || !usuario || !password || !cedula) {
      alert("Por favor completa todos los campos");
      return;
    }

    const resultado = await apiRequest('registrar', 'POST', {
      nombre, usuario, password, cedula
    });

    if (resultado.success) {
      alert("✅ Usuario registrado exitosamente");
      
      // Limpiar formulario
      document.getElementById("regNombre").value = "";
      document.getElementById("regUsuario").value = "";
      document.getElementById("regPassword").value = "";
      document.getElementById("regCedula").value = "";
      
      mostrarFormulario("login");
    } else {
      alert("❌ " + resultado.message);
    }
  };

  window.iniciarSesion = async function() {
    const usuario = document.getElementById("loginUsuario").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (!usuario || !password) {
      alert("Por favor ingresa usuario y contraseña");
      return;
    }

    const resultado = await apiRequest('login', 'POST', {
      usuario, password
    });

    if (resultado.success) {
      usuarioActual = resultado.usuario;
      await cargarCarrito();
      mostrarInterfazPrincipal();
    } else {
      alert("❌ " + resultado.message);
    }
  };

  let usuarioCambioPassword = null;

  window.buscarCuenta = async function() {
    const cedula = document.getElementById("recCedula").value.trim();

    if (!cedula) {
      alert("Por favor ingresa tu número de cédula");
      return;
    }

    const resultado = await apiRequest('buscar_cuenta', 'POST', { cedula });

    if (resultado.success) {
      usuarioCambioPassword = resultado.usuario;
      document.getElementById("mensajeCuentaEncontrada").textContent = 
        `Cuenta encontrada: ${resultado.usuario.nombre} (${resultado.usuario.usuario})`;
      document.getElementById("seccionOpcionesPassword").style.display = "block";
      document.getElementById("seccionCambioPassword").style.display = "none";
    } else {
      alert("❌ " + resultado.message);
      document.getElementById("seccionOpcionesPassword").style.display = "none";
      document.getElementById("seccionCambioPassword").style.display = "none";
      usuarioCambioPassword = null;
    }
  };

  window.mostrarPassword = function() {
    if (usuarioCambioPassword) {
      alert(`🔑 Tu contraseña es: ${usuarioCambioPassword.password}\n\n👤 Usuario: ${usuarioCambioPassword.usuario}`);
    }
  };

  window.mostrarCambioPassword = function() {
    document.getElementById("seccionOpcionesPassword").style.display = "none";
    document.getElementById("seccionCambioPassword").style.display = "block";
  };

  window.volverOpcionesRecuperar = function() {
    document.getElementById("nuevaPassword").value = "";
    document.getElementById("confirmarPassword").value = "";
    document.getElementById("seccionCambioPassword").style.display = "none";
    document.getElementById("seccionOpcionesPassword").style.display = "block";
  };

  window.resetearFormRecuperar = function() {
    document.getElementById("recCedula").value = "";
    document.getElementById("nuevaPassword").value = "";
    document.getElementById("confirmarPassword").value = "";
    document.getElementById("seccionOpcionesPassword").style.display = "none";
    document.getElementById("seccionCambioPassword").style.display = "none";
    usuarioCambioPassword = null;
  };

  window.cambiarPassword = async function() {
    const nuevaPassword = document.getElementById("nuevaPassword").value;
    const confirmarPassword = document.getElementById("confirmarPassword").value;

    if (!nuevaPassword || !confirmarPassword) {
      alert("Por favor completa ambos campos");
      return;
    }

    if (nuevaPassword !== confirmarPassword) {
      alert("❌ Las contraseñas no coinciden");
      return;
    }

    // Obtener la cédula del usuario encontrado
    const cedula = document.getElementById("recCedula").value.trim();
    
    const resultado = await apiRequest('cambiar_password', 'POST', {
      cedula: cedula,
      nueva_password: nuevaPassword
    });

    if (resultado.success) {
      alert("✅ Contraseña cambiada exitosamente");
      resetearFormRecuperar();
      mostrarFormulario("login");
    } else {
      alert("❌ " + resultado.message);
    }
  };

  window.cerrarSesion = function() {
    if (confirm("¿Deseas cerrar sesión?")) {
      usuarioActual = null;
      carrito = [];
      actualizarCarrito();
      
      document.getElementById("loginUsuario").value = "";
      document.getElementById("loginPassword").value = "";
      
      interfazPrincipal.style.display = "none";
      pantallaAuth.style.display = "flex";
      
      mostrarFormulario("login");
    }
  };

  window.toggleMenuUsuario = function() {
    const menu = document.getElementById("menuDesplegable");
    menu.classList.toggle("active");
  };

  document.addEventListener("click", (e) => {
    const menu = document.getElementById("menuDesplegable");
    const btnMenu = document.querySelector(".btn-menu-puntos");
    
    if (menu && btnMenu && !menu.contains(e.target) && !btnMenu.contains(e.target)) {
      menu.classList.remove("active");
    }
  });

  window.eliminarCuenta = async function() {
    if (!usuarioActual) return;

    const confirmar = confirm(
      `⚠️ ADVERTENCIA ⚠️\n\n¿Estás seguro de que deseas ELIMINAR tu cuenta?\n\nUsuario: ${usuarioActual.usuario}\nNombre: ${usuarioActual.nombre}\n\nEsta acción NO se puede deshacer.`
    );

    if (!confirmar) return;

    const confirmar2 = confirm(
      "¿Estás COMPLETAMENTE seguro?\n\nSe eliminarán todos tus datos permanentemente."
    );

    if (!confirmar2) return;

    const resultado = await apiRequest('eliminar_cuenta', 'POST', {
      usuario_id: usuarioActual.id
    });

    if (resultado.success) {
      alert("✅ Tu cuenta ha sido eliminada exitosamente");
      
      document.getElementById("menuDesplegable").classList.remove("active");
      
      usuarioActual = null;
      carrito = [];
      actualizarCarrito();
      
      document.getElementById("loginUsuario").value = "";
      document.getElementById("loginPassword").value = "";
      
      interfazPrincipal.style.display = "none";
      pantallaAuth.style.display = "flex";
      
      mostrarFormulario("login");
    } else {
      alert("❌ " + resultado.message);
    }
  };

  async function cargarCarrito() {
    if (!usuarioActual) return;
    
    const resultado = await apiRequest(`obtener_carrito&usuario_id=${usuarioActual.id}`, 'GET');
    
    if (resultado.success) {
      carrito = resultado.carrito.map(item => ({
        id: item.id,
        nombre: item.producto_nombre,
        precio: parseFloat(item.producto_precio)
      }));
      actualizarCarrito();
    }
  }

  function mostrarInterfazPrincipal() {
    pantallaAuth.style.display = "none";
    interfazPrincipal.style.display = "block";
    nombreUsuarioDisplay.textContent = `👤 ${usuarioActual.nombre}`;
    contenido.innerHTML = seccionProductos;
  }

  // ==== SECCIONES DINÁMICAS ====
  const seccionInicio = `
    <h2 class="titulo-seccion">Bienvenido a Tienda Naturales 🌿</h2>
    <p style="text-align:center; margin:30px;">
      Somos una tienda dedicada a ofrecer productos naturales, orgánicos y saludables para tu bienestar.
    </p>
  `;

  const seccionProductos = `
    <h2 class="titulo-seccion">Productos Medicinales Naturales</h2>
    <div class="productos">
      <div class="producto"><img src="img/capsulasjengibre.png"><h3>Cápsulas de Jengibre</h3><p class="precio">$28.000</p><button class="boton-comprar">Agregar al carrito</button></div>
      <div class="producto"><img src="img/temanzanilla.png"><h3>Té de Manzanilla</h3><p class="precio">$12.000</p><button class="boton-comprar">Agregar al carrito</button></div>
      <div class="producto"><img src="img/extractopropoleo.png"><h3>Extracto de Propóleo</h3><p class="precio">$35.000</p><button class="boton-comprar">Agregar al carrito</button></div>
      <div class="producto"><img src="img/jarabezabel.png"><h3>Jarabe de Eucalipto y Miel</h3><p class="precio">$25.000</p><button class="boton-comprar">Agregar al carrito</button></div>
      <div class="producto"><img src="img/unguentoarnica.png"><h3>Ungüento de Árnica</h3><p class="precio">$18.000</p><button class="boton-comprar">Agregar al carrito</button></div>
      <div class="producto"><img src="img/aceiteoregano.png"><h3>Aceite de Orégano</h3><p class="precio">$30.000</p><button class="boton-comprar">Agregar al carrito</button></div>
      <div class="producto"><img src="img/vitaminacnatural.png"><h3>Vitamina C Natural</h3><p class="precio">$22.000</p><button class="boton-comprar">Agregar al carrito</button></div>
    </div>
  `;

  const seccionOfertas = `
    <h2 class="titulo-seccion">Ofertas Especiales 🌿</h2>
    <div class="productos">
      <div class="producto"><img src="img/temanzanilla.png"><h3>Té de Manzanilla (20% off)</h3><p class="precio">$9.600</p><button class="boton-comprar">Agregar al carrito</button></div>
      <div class="producto"><img src="img/unguentoarnica.png"><h3>Ungüento de Árnica (15% off)</h3><p class="precio">$15.300</p><button class="boton-comprar">Agregar al carrito</button></div>
    </div>
  `;

  const seccionContacto = `
    <h2 class="titulo-seccion">Contáctanos</h2>
    <div style="text-align:center; margin: 40px;">
      <p>📞 Teléfono: +57 310 555 9090</p>
      <p>📧 Correo: contacto@tiendanaturales.com</p>
      <p>📍 Dirección: Calle 12 #8-45, Bogotá, Colombia</p>
    </div>
  `;

  // ==== NAVEGACIÓN ====
  document.getElementById("btnInicio").onclick = () => (contenido.innerHTML = seccionInicio);
  document.getElementById("btnProductos").onclick = () => (contenido.innerHTML = seccionProductos);
  document.getElementById("btnOfertas").onclick = () => (contenido.innerHTML = seccionOfertas);
  document.getElementById("btnContacto").onclick = () => (contenido.innerHTML = seccionContacto);

  // ==== CARRITO ====
  document.addEventListener("click", async (e) => {
    if (e.target.classList.contains("boton-comprar")) {
      const card = e.target.closest(".producto");
      const nombre = card.querySelector("h3").textContent;
      const precio = parseInt(card.querySelector(".precio").textContent.replace(/\D/g, ""));
      
      const resultado = await apiRequest('agregar_carrito', 'POST', {
        usuario_id: usuarioActual.id,
        producto_nombre: nombre,
        producto_precio: precio
      });
      
      if (resultado.success) {
        await cargarCarrito();
        alert(`"${nombre}" agregado al carrito 🛒`);
      } else {
        alert("❌ " + resultado.message);
      }
    }

    if (e.target.classList.contains("btn-eliminar")) {
      const carritoId = e.target.dataset.id;
      
      const resultado = await apiRequest('eliminar_carrito', 'POST', {
        carrito_id: carritoId
      });
      
      if (resultado.success) {
        await cargarCarrito();
      } else {
        alert("❌ " + resultado.message);
      }
    }
  });

  document.getElementById("btnCarrito").onclick = () => {
    actualizarModal();
    modal.style.display = "block";
  };
  cerrarModal.onclick = () => (modal.style.display = "none");
  window.onclick = (e) => { if (e.target === modal) modal.style.display = "none"; };

  finalizarCompra.onclick = async () => {
    if (carrito.length === 0) return alert("Tu carrito está vacío 😅");
    
    const resultado = await apiRequest('finalizar_compra', 'POST', {
      usuario_id: usuarioActual.id
    });
    
    if (resultado.success) {
      alert(`Gracias por tu compra 🛍️\nTotal: $${resultado.total.toLocaleString()}`);
      carrito = [];
      actualizarCarrito();
      modal.style.display = "none";
    } else {
      alert("❌ " + resultado.message);
    }
  };

  // ==== FUNCIONES ====
  function actualizarCarrito() {
    contadorCarrito.textContent = carrito.length;
    actualizarModal();
  }

  function actualizarModal() {
    if (carrito.length === 0) {
      itemsCarrito.innerHTML = "<p>Tu carrito está vacío 🛒</p>";
      totalCarrito.textContent = "";
      return;
    }

    itemsCarrito.innerHTML = carrito.map((p) =>
      `<p>${p.nombre} - $${p.precio.toLocaleString()} 
      <button class="btn-eliminar" data-id="${p.id}">❌</button></p>`
    ).join("");

    const total = carrito.reduce((acc, p) => acc + p.precio, 0);
    totalCarrito.textContent = `Total: $${total.toLocaleString()}`;
  }
});