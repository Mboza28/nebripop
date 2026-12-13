const validateAskAgent = {req, res, next} => {
    const {mensaje} = req.body || {}

    if(!mensaje || typeof !mensaje == 'string'){
    return res.status(400).json({ok: false, mensaje: 'Texto no valido'})
    }

    const
}





module.exports = {
    validateAskAgent
}