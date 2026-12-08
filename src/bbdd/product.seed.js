const {Producto} = require('../models/Producto');

const userId = '11111111-1111-1111-1111-111111111111';

const catCochesId = '22222222-2222-4222-8222-222222222201';
const catMotosId = '22222222-2222-4222-8222-222222222202';
    const catMotorAccesoriosId = '22222222-2222-4222-8222-222222222203';
    const catModaAccesoriosId = '22222222-2222-4222-8222-222222222204';
    const catInmobiliariaId = '22222222-2222-4222-8222-222222222205';
    const catDeporteOcioId = '22222222-2222-4222-8222-222222222206';
    const catBicicletasId = '22222222-2222-4222-8222-222222222207';
    const catHogarJardinId = '22222222-2222-4222-8222-222222222208';
    const catElectrodomesticosId = '22222222-2222-4222-8222-222222222209';
    const catCineLibrosMusicaId = '22222222-2222-4222-8222-222222222210';
    const catNinosBebesId = '22222222-2222-4222-8222-222222222211';
    const catColeccionismoId = '22222222-2222-4222-8222-222222222212';
    const catConstruccionReformasId = '22222222-2222-4222-8222-222222222213';
    const catIndustriaAgriculturaId = '22222222-2222-4222-8222-222222222214';
    const catEmpleoId = '22222222-2222-4222-8222-222222222215';
    const catServiciosId = '22222222-2222-4222-8222-222222222216';
    const catOtrosId = '22222222-2222-4222-8222-222222222217';

    //Motor y accesorios subcategorías
    const subRecambiosId = '22222222-2222-4222-8222-222222230601';
    const subTuningId = '22222222-2222-4222-8222-222222230602';
    const subMotorOtrosId = '22222222-2222-4222-8222-222222230603'; 

    //Deporte y ocio subcategorías
    const subFitnessId = '22222222-2222-4222-8222-222222230701';
    const subMontañaId = '22222222-2222-4222-8222-222222230702';
    const subPadelId = '22222222-2222-4222-8222-222222230703';
    const subAguaId = '22222222-2222-4222-8222-222222230704';
    const subDeporteOtrosId = '22222222-2222-4222-8222-222222230705';

    //Bicicletas subcategorías
    const subBiciMontañaId = '22222222-2222-4222-8222-222222230801';
    const subBiciCarreteraId = '22222222-2222-4222-8222-222222230802';
    const subBiciElectricaId = '22222222-2222-4222-8222-222222230803';
    const subBiciAccesoriosId = '22222222-2222-4222-8222-222222230804';
    const subBiciOtrosId = '22222222-2222-4222-8222-222222230805';

    //Electrodomésticos subcategorías
    const subFrigorificosId = '22222222-2222-4222-8222-222222230901';
    const subLavadorasId = '22222222-2222-4222-8222-222222230902';
    const subPequenoElectroId = '22222222-2222-4222-8222-222222230903';
    const subCocinaId = '22222222-2222-4222-8222-222222230904';
    const subElectroGrandesOtrosId = '22222222-2222-4222-8222-222222230905'

    //Coleccionismo subcategorías
    const subMonedasId = '22222222-2222-4222-8222-222222231001';
    const subSellosId = '22222222-2222-4222-8222-222222231002';
    const subFigurasId = '22222222-2222-4222-8222-222222231003';
    const subAntiguedadesId = '22222222-2222-4222-8222-222222231004';
    const subColeccionismoOtrosId = '22222222-2222-4222-8222-222222231005';

    //Construcción y reformas subcategorías
    const subMaterialesId = '22222222-2222-4222-8222-222222231301';
    const subHerramientasId = '22222222-2222-4222-8222-222222231302';
    const subReformasId = '22222222-2222-4222-8222-222222231303';
    const subFontaneriaId = '22222222-2222-4222-8222-222222231103';
    const subElectricidadId = '22222222-2222-4222-8222-222222231104';
    const subConstruccionOtrosId = '22222222-2222-4222-8222-222222231304';

    //Industria y agricultura subcategorías
    const subMaquinariaId       = '22222222-2222-4222-8222-222222231201';
    const subEquipamientoId     = '22222222-2222-4222-8222-222222231202';
    const subTractoresId        = '22222222-2222-4222-8222-222222231203';
    const subIndustriaOtrosId   = '22222222-2222-4222-8222-222222231204';

    //Empleo subcategorías
    const subHosteleriaId       = '22222222-2222-4222-8222-222222231301';
    const subAdministracionId   = '22222222-2222-4222-8222-222222231302';
    const subComercialId        = '22222222-2222-4222-8222-222222231303';
    const subTransporteId       = '22222222-2222-4222-8222-222222231304';
    const subEmpleoOtrosId      = '22222222-2222-4222-8222-222222231305';

    //Servicios subcategorías
    const subClasesId           = '22222222-2222-4222-8222-222222231401';
    const subCuidadoId          = '22222222-2222-4222-8222-222222231402';
    const subHogarReparacionesId = '22222222-2222-4222-8222-222222231403';
    const subBellezaId          = '22222222-2222-4222-8222-222222231404';
    const subServiciosOtrosId   = '22222222-2222-4222-8222-222222231405';

    //Inmobiliaria subcategorías
    const subVentaId            = '22222222-2222-4222-8222-222222230001';
    const subAlquilerId         = '22222222-2222-4222-8222-222222230002';
    const subCompartirId        = '22222222-2222-4222-8222-222222230003';
    const subGarajesId          = '22222222-2222-4222-8222-222222230004';
    const subInmoOtrosId        = '22222222-2222-4222-8222-222222230005';

    // Moda y accesorios subcategorías
    const subRopaId             = '22222222-2222-4222-8222-222222230101';
    const subCalzadoId          = '22222222-2222-4222-8222-222222230102';
    const subBolsosId           = '22222222-2222-4222-8222-222222230103';
    const subJoyeriaId          = '22222222-2222-4222-8222-222222230104';
    const subModaOtrosId        = '22222222-2222-4222-8222-222222230105';

    // Electrónica subcategorías
    const subMovilesId          = '22222222-2222-4222-8222-222222230201';
    const subInformaticaId      = '22222222-2222-4222-8222-222222230202';
    const subTvFotoId           = '22222222-2222-4222-8222-222222230203';
    const subSmartwatchesId     = '22222222-2222-4222-8222-222222230204';
    const subElectroOtrosId     = '22222222-2222-4222-8222-222222230205';

    // Hogar y jardín subcategorías
    const subMueblesId          = '22222222-2222-4222-8222-222222230301';
    const subDecoracionId       = '22222222-2222-4222-8222-222222230302';
    const subJardinId           = '22222222-2222-4222-8222-222222230303';
    const subClimatizacionId    = '22222222-2222-4222-8222-222222230304';
    const subHogarOtrosId       = '22222222-2222-4222-8222-222222230305';

    // Niños y bebés subcategorías
    const subJuguetesId         = '22222222-2222-4222-8222-222222230401';
    const subCarritosId         = '22222222-2222-4222-8222-222222230402';
    const subRopaInfantilId     = '22222222-2222-4222-8222-222222230403';
    const subNinosOtrosId       = '22222222-2222-4222-8222-222222230404';

    // Cine, libros y música subcategorías
    const subLibrosId           = '22222222-2222-4222-8222-222222230501';
    const subPeliculasId        = '22222222-2222-4222-8222-222222230502';
    const subMusicaId           = '22222222-2222-4222-8222-222222230503';
    const subInstrumentosId     = '22222222-2222-4222-8222-222222230504';
    const subCineOtrosId        = '22222222-2222-4222-8222-222222230505';

const productoConsolaId = '33333333-3333-4333-8333-333333333301';

const productosDatabase = [
    {
        producto_id: productoConsolaId,
        titulo: 'Game Boy Advance SP',
        descripcion: 'Consola portátil de Nintendo, modelo Game Boy Advance SP, en color negro. Incluye cargador y funda protectora.',
        precio: 160.00,
        estado: 'Como nuevo',
        imagen_url: '',
        disponible: true,
        categoria_id: subInformaticaId,
        usuarioId: userId
    }

]

const productsSeed = async () => {
    await Producto.bulkCreate(productosDatabase)
    console.log('Productos ejecutados correctamente')
}

module.exports = {
    productosDatabase,
    productsSeed,
}

