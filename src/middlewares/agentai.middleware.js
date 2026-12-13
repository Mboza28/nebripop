const validateAskAgent = (req, res, next) => {
    const {mensaje} = req.body || {}

    if(!mensaje || typeof !mensaje == 'string'){
    return res.status(400).json({
        ok: false, 
        mensaje: 'Texto no valido'
    })
    }
        
    const mensajeValido = mensaje.trim()

    if(mensajeValido.lenght === 0 || mensajeValido.lenght > 500){
        return res.status(400).json({
            ok:false, 
            mensaje: 'Mensaje vacio o superasdos los 500 caracteres'
        })
    }
    
    req.body.mensaje = mensajeValido
    return next(error)
    
}
module.exports = {validateAskAgent}