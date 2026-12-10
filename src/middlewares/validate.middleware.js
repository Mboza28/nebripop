const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

//Recibe el nombre del parámetro de la URL
function validateUUID(paranName) {
    return (req, res, next) => {
        if (!UUID_REGEX.test(req.params[paranName])) {
            return res.status(400).json({
                ok: false,
                mensaje: "El id es invalido"
            })
        }
        next();
    };
}

module.exports = {validateUUID, UUID_REGEX};