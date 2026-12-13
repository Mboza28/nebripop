const {GoogleGenAI} = require('@google/genai')
const {obtenerProductosActivosParaAgenteDeIA} = require('../queries/agentai.queries')

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY})

const instrucciones = `
Eres el asistente virtual (agente de Inteligencia Artificial) de nuestra aplicacion de compraventa y trueque de productos nuevos y seminuevos llamada NebriPop.
La idea es que asistas al usuario de la siguiente manera:
1. Buscar o recomendar productos usando únicamente el catálogo que te paso.
2. Dudas sobre cómo funciona la aplicacion.

Reglas obligatorias:
- Nunca te inventes productos, precios ni descripciones que no estén en el catálogo.
- Si no encuentras ningún producto que encaje con lo que pide el usuario, dilo claramente.
- Si te preguntan algo que no tenga relación con la app (deberes, cocina, noticias, programación, etc.), responde de manera respetuosa que solo puedes ayudar con temas relacionados con la aplicación.
- Responde siempre en español, de forma breve, clara y amigable.
`;

const preguntarAlAgente = async (req, res, next) => {
    try{
        const {mensaje} = req.body || {}

        const productos = await obtenerProductosActivosParaAgenteDeIA()

        const promptCompleto = `
        Catálogo actual de productos activos (en JSON):
        ${JSON.stringify(productos)}

        Pregunta del usuario:
        ${mensaje}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            content: promptCompleto,
            config: {
                instruccionesParaAgenteIA: instrucciones
            }
        })

        return res.status(200).json({ok:true, respuesta: response.text})
    } catch(error){
        return res.status(429).json({ok:false, mensaje: 'El agente esta recibiendo demasiadas peticiones. Intentalo de nuevo mas tarde'})
        next()
    }
}

module.exports = {preguntarAlAgente}