// utils/plantillasData.js

// Plantillas predefinidas con estilos CSS
export const PLANTILLAS_PREDEFINIDAS = {
    basica: {
        nombre: 'Plantilla Básica',
        contenido: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
    <div style="background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
        <h1 style="color: #333; text-align: center; margin-bottom: 30px;">{{titulo}}</h1>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Estimado/a {{nombre}},
        </p>
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            {{mensaje_principal}}
        </p>
        <hr style="border: none; height: 1px; background-color: #eee; margin: 30px 0;">
        <p style="color: #666; line-height: 1.6; font-size: 16px;">
            Saludos cordiales,<br>
            {{nombre_empresa}}
        </p>
    </div>
</div>`
    },
    promocional: {
        nombre: 'Plantilla Promocional',
        contenido: `<div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
    <div style="padding: 40px; text-align: center;">
        <h1 style="color: #ffffff; font-size: 32px; margin-bottom: 20px; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">
            {{titulo_promocion}}
        </h1>
        <div style="background-color: #ffffff; padding: 30px; border-radius: 12px; margin: 20px 0; box-shadow: 0 8px 32px rgba(0,0,0,0.1);">
            <h2 style="color: #333; margin-bottom: 20px;">Hola {{nombre}},</h2>
            <p style="color: #666; line-height: 1.8; font-size: 16px; margin-bottom: 30px;">
                {{descripcion_oferta}}
            </p>
            <div style="background: linear-gradient(45deg, #ff6b6b, #ee5a24); padding: 20px; border-radius: 8px; margin: 30px 0;">
                <h3 style="color: #ffffff; margin: 0; font-size: 24px;">{{descuento}}</h3>
            </div>
            <a href="{{enlace_accion}}" style="display: inline-block; background: linear-gradient(45deg, #667eea, #764ba2); color: #ffffff; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0;">
                {{texto_boton}}
            </a>
            <p style="color: #999; font-size: 12px; margin-top: 30px;">
                Válido hasta: {{fecha_vencimiento}}
            </p>
        </div>
        <p style="color: #ffffff; font-size: 14px; opacity: 0.8;">
            {{nombre_empresa}} - {{direccion}}
        </p>
    </div>
</div>`
    },
    newsletter: {
        nombre: 'Newsletter Corporativo',
        contenido: `<div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <header style="background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%); padding: 30px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 300;">{{nombre_newsletter}}</h1>
        <p style="color: #b8d4f7; margin: 10px 0 0 0; font-size: 16px;">{{fecha_edicion}}</p>
    </header>
    
    <div style="padding: 40px 30px;">
        <h2 style="color: #2a5298; border-bottom: 3px solid #e3f2fd; padding-bottom: 10px; margin-bottom: 25px;">
            Estimado/a {{nombre}},
        </h2>
        
        <div style="margin-bottom: 40px;">
            <h3 style="color: #1e3c72; margin-bottom: 15px;">{{titulo_articulo_1}}</h3>
            <p style="color: #666; line-height: 1.7; margin-bottom: 20px;">{{contenido_articulo_1}}</p>
            <a href="{{enlace_articulo_1}}" style="color: #2a5298; text-decoration: none; font-weight: 500;">Leer más →</a>
        </div>
        
        <hr style="border: none; height: 2px; background: linear-gradient(90deg, #e3f2fd 0%, #2a5298 50%, #e3f2fd 100%); margin: 40px 0;">
        
        <div style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); padding: 25px; border-radius: 10px; border-left: 4px solid #2a5298;">
            <h4 style="color: #2a5298; margin: 0 0 15px 0;">Próximos Eventos</h4>
            <p style="color: #666; margin: 0; line-height: 1.6;">{{eventos_proximos}}</p>
        </div>
    </div>
    
    <footer style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #dee2e6;">
        <p style="color: #6c757d; margin: 0 0 10px 0; font-size: 14px;">
            {{nombre_empresa}} | {{direccion}} | {{telefono}}
        </p>
        <p style="color: #6c757d; margin: 0; font-size: 12px;">
            <a href="{{enlace_darse_baja}}" style="color: #6c757d;">Darse de baja</a> | 
            <a href="{{enlace_politica_privacidad}}" style="color: #6c757d;">Política de Privacidad</a>
        </p>
    </footer>
</div>`
    },
    notificacion: {
        nombre: 'Notificación de Sistema',
        contenido: `<div style="font-family: 'Inter', system-ui, -apple-system, sans-serif; max-width: 500px; margin: 0 auto; background-color: #ffffff;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2px; border-radius: 12px;">
        <div style="background-color: #ffffff; padding: 30px; border-radius: 10px;">
            <div style="text-align: center; margin-bottom: 30px;">
                <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
                    <span style="color: #ffffff; font-size: 24px; font-weight: bold;">!</span>
                </div>
                <h1 style="color: #333; margin: 0; font-size: 24px; font-weight: 600;">{{tipo_notificacion}}</h1>
            </div>
            
            <div style="background-color: #f8f9ff; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; margin-bottom: 25px;">
                <p style="color: #333; margin: 0; font-weight: 500; margin-bottom: 10px;">Hola {{nombre}},</p>
                <p style="color: #666; margin: 0; line-height: 1.6;">{{mensaje_notificacion}}</p>
            </div>
            
            <div style="background-color: #ffffff; border: 2px solid #e9ecef; border-radius: 8px; padding: 20px; margin-bottom: 25px;">
                <h3 style="color: #495057; margin: 0 0 15px 0; font-size: 16px;">Detalles:</h3>
                <table style="width: 100%; font-size: 14px;">
                    <tr>
                        <td style="color: #6c757d; padding: 5px 0; width: 40%;">Fecha:</td>
                        <td style="color: #333; padding: 5px 0;">{{fecha}}</td>
                    </tr>
                    <tr>
                        <td style="color: #6c757d; padding: 5px 0;">Referencia:</td>
                        <td style="color: #333; padding: 5px 0;">{{referencia}}</td>
                    </tr>
                    <tr>
                        <td style="color: #6c757d; padding: 5px 0;">Estado:</td>
                        <td style="color: #333; padding: 5px 0;">{{estado}}</td>
                    </tr>
                </table>
            </div>
            
            <div style="text-align: center;">
                <a href="{{enlace_accion}}" style="display: inline-block; background: linear-gradient(135deg, #667eea, #764ba2); color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 500; margin-bottom: 20px;">
                    {{texto_accion}}
                </a>
            </div>
            
            <hr style="border: none; height: 1px; background-color: #e9ecef; margin: 25px 0;">
            
            <p style="color: #6c757d; font-size: 12px; text-align: center; margin: 0; line-height: 1.5;">
                Este es un mensaje automático de {{sistema}}<br>
                Si tienes dudas, contacta a {{email_soporte}}
            </p>
        </div>
    </div>
</div>`
    }
}

// Datos simulados para el preview
export const DATOS_SIMULADOS = {
    nombre: 'Juan Pérez',
    email: 'juan.perez@email.com',
    centro: 'Centro Regional Antioquia',
    titulo: 'Bienvenido a nuestro sistema',
    mensaje_principal: 'Nos complace informarte que tu solicitud ha sido procesada exitosamente.',
    nombre_empresa: 'SENA - Servicio Nacional de Aprendizaje',
    titulo_promocion: '¡Oferta Especial!',
    descripcion_oferta: 'Aprovecha nuestra promoción especial con descuentos de hasta el 50% en cursos seleccionados.',
    descuento: '50% OFF',
    enlace_accion: '#',
    texto_boton: 'Aprovechar Oferta',
    fecha_vencimiento: '31 de Diciembre, 2024',
    direccion: 'Calle 123 #45-67, Medellín, Colombia',
    nombre_newsletter: 'Boletín Informativo SENA',
    fecha_edicion: 'Diciembre 2024',
    titulo_articulo_1: 'Nuevos Cursos Disponibles',
    contenido_articulo_1: 'Descubre los nuevos programas formativos que hemos diseñado para ti.',
    enlace_articulo_1: '#',
    titulo_articulo_2: 'Graduaciones del Mes',
    contenido_articulo_2: 'Celebramos junto a nuestros aprendices sus logros académicos.',
    enlace_articulo_2: '#',
    eventos_proximos: 'Feria de Empleo - 15 de Enero | Webinar Tecnología - 20 de Enero',
    telefono: '+57 (4) 123-4567',
    enlace_darse_baja: '#',
    enlace_politica_privacidad: '#',
    tipo_notificacion: 'Actualización Importante',
    mensaje_notificacion: 'Tu información ha sido actualizada en el sistema.',
    fecha: new Date().toLocaleDateString(),
    referencia: 'REF-2024-001',
    estado: 'Completado',
    sistema: 'Sistema SAVA',
    email_soporte: 'soporte@sena.edu.co',
    texto_accion: 'Ver Detalles'
}