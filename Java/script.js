class EventFormManager {
  constructor() {
    this.form = document.getElementById('eventForm');
    this.cantidadInput = document.getElementById('cantidadJovenes');
    this.generarBtn = document.getElementById('generarCampos');
    this.jovenesSection = document.getElementById('jovenesSection');
    this.jovenesContainer = document.getElementById('jovenesContainer');
    this.formActions = document.getElementById('formActions');
    this.previewModal = document.getElementById('previewModal');
    this.successModal = document.getElementById('successModal');
    
    this.initializeEventListeners();
  }

  initializeEventListeners() {
    // Generar campos dinámicos
    this.generarBtn.addEventListener('click', () => this.generarCamposJovenes());
    
    // Validación en tiempo real de cantidad
    this.cantidadInput.addEventListener('input', () => this.validarCantidad());
    
    // Submit del formulario
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    
    // Vista previa
    document.getElementById('previewBtn').addEventListener('click', () => this.mostrarVistaPrevia());
    
    // Modal controls
    document.querySelector('.close').addEventListener('click', () => this.cerrarModal('previewModal'));
    document.getElementById('closePreview').addEventListener('click', () => this.cerrarModal('previewModal'));
    document.getElementById('confirmSubmit').addEventListener('click', () => this.confirmarEnvio());
    document.getElementById('newForm').addEventListener('click', () => this.nuevoFormulario());
    
    // Cerrar modal al hacer click fuera
    window.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal')) {
        this.cerrarModal(e.target.id);
      }
    });
  }

  // Método eliminado ya que no necesitamos fecha por defecto

  validarCantidad() {
    const cantidad = parseInt(this.cantidadInput.value);
    const isValid = cantidad >= 1 && cantidad <= 100;
    
    this.generarBtn.disabled = !isValid;
    this.generarBtn.style.opacity = isValid ? '1' : '0.5';
    
    if (cantidad > 100) {
      this.mostrarMensaje('La cantidad máxima es 100 jóvenes', 'warning');
    }
  }

  generarCamposJovenes() {
    const cantidad = parseInt(this.cantidadInput.value);
    
    if (!cantidad || cantidad < 1) {
      this.mostrarMensaje('Por favor ingrese una cantidad válida', 'error');
      return;
    }

    // Limpiar container anterior
    this.jovenesContainer.innerHTML = '';
    
    // Generar campos para cada joven
    for (let i = 1; i <= cantidad; i++) {
      this.crearCampoJoven(i);
    }
    
    // Mostrar sección y botones
    this.jovenesSection.style.display = 'block';
    this.formActions.style.display = 'flex';
    
    // Scroll suave a la sección
    this.jovenesSection.scrollIntoView({ behavior: 'smooth' });
    
    this.mostrarMensaje(`Se generaron ${cantidad} campos para registro`, 'success');
  }

  crearCampoJoven(numero) {
    const jovenCard = document.createElement('div');
    jovenCard.className = 'joven-card';
    jovenCard.innerHTML = `
      <h3>Joven #${numero}</h3>
      <div class="form-row">
        <div class="form-group">
          <label for="nombre_${numero}">Nombre Completo</label>
          <input type="text" id="nombre_${numero}" name="jovenes[${numero}][nombre]" required 
                 placeholder="Nombre y apellidos completos">
        </div>
        <div class="form-group">
          <label for="email_${numero}">Correo Electrónico</label>
          <input type="email" id="email_${numero}" name="jovenes[${numero}][email]" required 
                 placeholder="ejemplo@correo.com">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="telefono_${numero}">Teléfono</label>
          <input type="tel" id="telefono_${numero}" name="jovenes[${numero}][telefono]" required 
                 placeholder="Ej: +57 300 123 4567">
        </div>
        <div class="form-group">
          <label for="edad_${numero}">Edad</label>
          <input type="number" id="edad_${numero}" name="jovenes[${numero}][edad]" 
                 min="12" max="35" required placeholder="Edad en años">
        </div>
      </div>
      <div class="form-group">
        <label for="direccion_${numero}">Dirección de Residencia</label>
        <input type="text" id="direccion_${numero}" name="jovenes[${numero}][direccion]" required 
               placeholder="Dirección completa donde vive">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="ciudad_${numero}">Ciudad</label>
          <input type="text" id="ciudad_${numero}" name="jovenes[${numero}][ciudad]" required 
                 placeholder="Ciudad de residencia">
        </div>
        <div class="form-group">
          <label for="iglesia_${numero}">Iglesia</label>
          <input type="text" id="iglesia_${numero}" name="jovenes[${numero}][iglesia]" 
                 required placeholder="Nombre de la iglesia">
        </div>
      </div>
      <div class="form-group checkbox-group">
        <label class="checkbox-label">
          <input type="checkbox" id="asistio_${numero}" name="jovenes[${numero}][asistio]" value="Si">
          <span class="checkmark"></span>
          ¿Asistió el domingo siguiente al evento?
        </label>
      </div>
    `;
    
    this.jovenesContainer.appendChild(jovenCard);
    
    // Agregar validación en tiempo real para email
    const emailInput = jovenCard.querySelector(`#email_${numero}`);
    emailInput.addEventListener('blur', () => this.validarEmail(emailInput));
  }

  validarEmail(input) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(input.value);
    
    input.style.borderColor = isValid ? '#ddd' : '#e74c3c';
    
    if (!isValid && input.value) {
      this.mostrarMensaje('Por favor ingrese un correo válido', 'warning');
    }
  }

  handleSubmit(e) {
    e.preventDefault();
    
    if (!this.validarFormulario()) {
      return;
    }
    
    this.mostrarVistaPrevia();
  }

  validarFormulario() {
    const requiredFields = this.form.querySelectorAll('[required]');
    let isValid = true;
    let firstInvalidField = null;
    
    requiredFields.forEach(field => {
      if (!field.value.trim()) {
        field.style.borderColor = '#e74c3c';
        isValid = false;
        if (!firstInvalidField) {
          firstInvalidField = field;
        }
      } else {
        field.style.borderColor = '#ddd';
      }
    });
    
    if (!isValid) {
      this.mostrarMensaje('Por favor complete todos los campos obligatorios', 'error');
      if (firstInvalidField) {
        firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalidField.focus();
      }
    }
    
    return isValid;
  }

  mostrarVistaPrevia() {
    const formData = new FormData(this.form);
    const data = this.procesarDatos(formData);
    
    const previewContent = document.getElementById('previewContent');
    previewContent.innerHTML = this.generarVistaPrevia(data);
    
    this.previewModal.style.display = 'block';
  }

  procesarDatos(formData) {
    // *** DEBUGGING: Verificar qué datos se están obteniendo del formulario ***
    console.log('=== DATOS RAW DEL FORMULARIO ===');
    console.log('zona:', formData.get('zona'));
    console.log('lider:', formData.get('lider'));
    console.log('cantidadJovenes:', formData.get('cantidadJovenes'));
    console.log('================================');
    
    const data = {
      evento: {
        zona: formData.get('zona'),
        lider: formData.get('lider'),
        cantidadJovenes: formData.get('cantidadJovenes')
      },
      jovenes: []
    };
    
    const cantidad = parseInt(data.evento.cantidadJovenes);
    
    for (let i = 1; i <= cantidad; i++) {
      const joven = {
        numero: i,
        nombre: formData.get(`jovenes[${i}][nombre]`),
        email: formData.get(`jovenes[${i}][email]`),
        telefono: formData.get(`jovenes[${i}][telefono]`),
        edad: formData.get(`jovenes[${i}][edad]`),
        direccion: formData.get(`jovenes[${i}][direccion]`),
        ciudad: formData.get(`jovenes[${i}][ciudad]`),
        iglesia: formData.get(`jovenes[${i}][iglesia]`),
        asistio: formData.get(`jovenes[${i}][asistio]`) || 'No'
      };
      data.jovenes.push(joven);
    }
    
    return data;
  }

  generarVistaPrevia(data) {
    let html = `
      <div class="preview-section">
        <h4>Información del Evento</h4>
        <div class="preview-item"><strong>Zona:</strong> ${data.evento.zona}</div>
        <div class="preview-item"><strong>Líder de Zona:</strong> ${data.evento.lider}</div>
        <div class="preview-item"><strong>Total de Jóvenes:</strong> ${data.evento.cantidadJovenes}</div>
      </div>
    `;
    
    data.jovenes.forEach(joven => {
      html += `
        <div class="preview-section">
          <h4>Joven #${joven.numero}</h4>
          <div class="preview-item"><strong>Nombre:</strong> ${joven.nombre}</div>
          <div class="preview-item"><strong>Email:</strong> ${joven.email}</div>
          <div class="preview-item"><strong>Teléfono:</strong> ${joven.telefono}</div>
          ${joven.edad ? `<div class="preview-item"><strong>Edad:</strong> ${joven.edad} años</div>` : ''}
          <div class="preview-item"><strong>Dirección:</strong> ${joven.direccion}</div>
          <div class="preview-item"><strong>Ciudad:</strong> ${joven.ciudad}</div>
          ${joven.iglesia ? `<div class="preview-item"><strong>Iglesia:</strong> ${joven.iglesia}</div>` : ''}
          <div class="preview-item"><strong>Asistió domingo siguiente:</strong> ${joven.asistio}</div>
        </div>
      `;
    });
    
    return html;
  }

  async confirmarEnvio() {
    this.cerrarModal('previewModal');
    
    // Mostrar mensaje de envío
    this.mostrarMensaje('Enviando información...', 'info');
    
    try {
      // Obtener los datos del formulario
      const formData = new FormData(this.form);
      const data = this.procesarDatos(formData);
      
      // *** DEBUGGING: Mostrar exactamente qué se está enviando ***
      console.log('=== DATOS QUE SE ENVÍAN AL GOOGLE SCRIPT ===');
      console.log('Estructura completa:', JSON.stringify(data, null, 2));
      console.log('Evento:', data.evento);
      console.log('Primer joven:', data.jovenes[0]);
      console.log('===============================================');
      
      // Verificar que la estructura sea correcta
      if (!data.evento.zona || !data.evento.lider || !data.evento.cantidadJovenes) {
        throw new Error('Faltan datos del evento');
      }
      
      if (!data.jovenes || data.jovenes.length === 0) {
        throw new Error('No hay datos de jóvenes');
      }
      
      // Verificar que cada joven tenga los campos correctos
      data.jovenes.forEach((joven, index) => {
        if (!joven.nombre || !joven.email || !joven.iglesia) {
          throw new Error(`Faltan datos del joven #${index + 1}`);
        }
      });
      
      // URL de tu Google Apps Script - ACTUALIZADA
      const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx7qDEWE7xXzskAVBgIOWWB5450OelXkKAJ_OUmNfZxZC3-uK0dOcU3vRtMk-Hqkvkj/exec';
      
      // Método 1: Enviar como FormData (más compatible)
      const formDataToSend = new FormData();
      formDataToSend.append('data', JSON.stringify(data));
      
      console.log('Enviando datos al Google Apps Script...');
      console.log('JSON que se envía:', JSON.stringify(data));
      
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        body: formDataToSend,
        mode: 'no-cors' // Cambiar a no-cors para evitar problemas de CORS
      });
      
      console.log('Respuesta recibida del servidor');
      
      // Con no-cors no podemos leer la respuesta, pero si no hay error, asumimos éxito
      this.successModal.style.display = 'block';
      this.mostrarMensaje('¡Registro enviado exitosamente!', 'success');
      
    } catch (error) {
      console.error('Error al enviar datos:', error);
      this.mostrarMensaje(`Error: ${error.message}`, 'error');
    }
  }

  nuevoFormulario() {
    this.cerrarModal('successModal');
    this.form.reset();
    this.jovenesSection.style.display = 'none';
    this.formActions.style.display = 'none';
    this.jovenesContainer.innerHTML = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cerrarModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
  }

  mostrarMensaje(mensaje, tipo) {
    // Crear elemento de mensaje
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${tipo}`;
    messageDiv.textContent = mensaje;
    
    // Estilos del mensaje
    Object.assign(messageDiv.style, {
      position: 'fixed',
      top: '20px',
      right: '20px',
      padding: '15px 20px',
      borderRadius: '8px',
      color: 'white',
      fontWeight: '600',
      zIndex: '9999',
      maxWidth: '300px',
      boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
      transform: 'translateX(100%)',
      transition: 'transform 0.3s ease'
    });
    
    // Colores según tipo
    const colors = {
      success: '#27ae60',
      error: '#e74c3c',
      warning: '#f39c12',
      info: '#3498db'
    };
    
    messageDiv.style.backgroundColor = colors[tipo] || colors.info;
    
    document.body.appendChild(messageDiv);
    
    // Animación de entrada
    setTimeout(() => {
      messageDiv.style.transform = 'translateX(0)';
    }, 100);
    
    // Remover después de 4 segundos
    setTimeout(() => {
      messageDiv.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (messageDiv.parentNode) {
          messageDiv.parentNode.removeChild(messageDiv);
        }
      }, 300);
    }, 4000);
  }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new EventFormManager();
});
