import { useContext, useEffect, useState } from "react"
import Header from "../Header/Header"
import { GlobalContext } from "../../Context/GlobalContext"
import { ICompra, ICompraDto, IInsumoComp, IinsumoCompra, IViaje, rolesNum } from "../../Utils/Interfaces"

export default function Compras () {
    
    const global = useContext(GlobalContext)
    const [display, setDisplay] = useState(0)
    const [selectedReparto,setSelectedReparto] = useState(999)
    const [showComprados, setShowComprados] = useState(false)
    const [custom, setCustom] = useState(false)
    const [areas, setAreas] = useState<string[]>([])
    const [insumosComp, setInsumosComp] = useState<IInsumoComp[]>([])
    const [filteredIns, setFilteredIns] = useState<IInsumoComp[]>([])
    const [filteredCompra, setFilteredCompra] = useState<ICompra[]>([])
    const [search, setSearch] = useState("")
    const [nro, setNro] = useState("")
    const [proveedor, setProveedor] = useState("")
    const [fullnameF, setFullnameF] = useState("")
    const [areaF, setAreaF] = useState("")
    const [viajes, setViajes] = useState<IViaje[]>([])
    const [filterDate, setFilterDate] = useState({
        start: "",
        end: ""
    })
    const [compra, setCompra] = useState<ICompraDto>({
        area: '',
        tipo: '',
        descripcion: '',
        lugar: '',
        fullname: '',
        compras: [],
        proveedor: '',
        date: ""
    })
    const [insumo, setInsumo] = useState<IinsumoCompra>({
        descripcion: '',
        cantidad: 0
    })

    useEffect(() => {
        if(global) {
            if(global.login === false) global?.sessionFn()
            global.getInsumosComplete().then(ins => setInsumosComp(ins))
            global.getAreasFn().then(ars => setAreas(ars))
            global.getViajesFn().then(vjs => setViajes(vjs))
        }

    },[])

    useEffect(() => {
        setCompra({area: '',tipo: '',descripcion: '',lugar: '',fullname: '',
        compras: [],proveedor: '', date: ""})
        setInsumo({descripcion: '', cantidad: 0})
        setNro("")
        setAreaF("")
        setFullnameF("")
        setProveedor("")
        setFilterDate({start: "",end: ""})
        if(display === 2) {
            if(global?.user.rol !== rolesNum.admin && global?.user.rol !== rolesNum.administrativo) {
                global?.getAllCompras(true, global.user.last_name+" "+global.user.first_name) 
            }
            else {
               global?.getAllCompras(true) 
            }
        }
        else if(display === 3) {
            if(global?.user.rol !== rolesNum.admin && global?.user.rol !== rolesNum.administrativo) {
                global?.getAllCompras(false, global.user.last_name+" "+global.user.first_name) 
            }
            else {
               global?.getAllCompras(false) 
            }
        }

    },[display])

    useEffect(() => {
        if(global) {
            let arr: IInsumoComp[] = insumosComp
            if(search.length>3) {
                arr = arr.filter(ins => ins.descripcion.toLowerCase().includes(search.toLowerCase()))
            }
            if(compra.area === "Limpieza"){
                arr = arr.filter(ins => (ins.categoria === "Limpieza" || ins.categoria === "LIMP"))
            }
            if(compra.area === "Seguridad"){
                arr = arr.filter(ins => (ins.categoria === "Seguridad" || ins.categoria === "SEGU"))
            }
            if(compra.area === "Racionamiento"){
                arr = arr.filter(ins => (ins.categoria === "Racionamiento" || ins.categoria === "RACI"))
            }
            if(compra.area === "Mantenimiento"){
                arr = arr.filter(ins => (ins.categoria === "Mantenimiento" || ins.categoria === "MAN"))
            }
            if(compra.tipo === "Indumentaria"){
                arr = arr.filter(ins => (ins.rubro === "Indumentar" || ins.rubro === "IND"))
            }
            setFilteredIns(arr)
        }

    },[insumosComp,search,compra.area, compra.tipo])

    useEffect(() => {
        setCustom(true)
        if(compra.tipo === "Insumo" || compra.tipo === "Indumentaria") {
            setCustom(false)
        }

    },[compra.tipo])

    useEffect(() => {
        if(global) {
            let filtered = global?.compras
            if(proveedor.length > 0) filtered = filtered.filter(c => c.proveedor.includes(proveedor))
            if(fullnameF) filtered = filtered.filter(c => c.fullname.includes(fullnameF))
            if(areaF) filtered = filtered.filter(c => c.area.includes(areaF))
            if(filterDate.start) {
                const startDate = new Date(filterDate.start)
                filtered = filtered.filter(c => {
                    const fecha = new Date(c.fecha)
                    if(fecha >= startDate) return c
                })
            }
            if(filterDate.end) {
                const startEnd = new Date(filterDate.end)
                filtered = filtered.filter(c => {
                    const fecha = new Date(c.fecha)
                    if(fecha <= startEnd) return c
                })
            }
            setFilteredCompra(filtered)
        }
    },[proveedor, fullnameF, areaF, filterDate, global?.compras])

    const addInsumo = () => {
        if(insumo.cantidad && insumo.descripcion.length > 3){
            compra.compras.push(insumo)
            setInsumo({descripcion: '',cantidad: 0})
        }
        else {
            alert("Ingrese una descripcion mas larga y una cantidad")
        }
    }
    const addInsumoV = (viaje:string) => {
        if(viaje.length > 0){
            const insum: IinsumoCompra = {
                descripcion: viaje,
                cantidad: 1
            }
            compra.compras.push(insum)
            setCompra({...compra})
        }
        else {
            alert("Ingrese un viaje valido")
        }
    }

    const deleteInsumo = (index: number) => {
        if(confirm("Quieres eliminar el insumo/servicio?")) {
            console.log("INDEX ",index)
            compra.compras.splice(index,1)
            setCompra({...compra})
        }
    }

    const registrarCompra = () => {
        if(compra.area === 'Logistica/Deposito') {
            compra.tipo = "TRANSPORTE"
            compra.lugar = "RIACHUELO"
            compra.date = new Date().toISOString()
        }
        if(compra.area.length>0 && compra.tipo.length>0 && compra.lugar.length>0 && 
            compra.compras.length >0 && global && compra.date.length > 0){
            if(compra.proveedor.length === 0) compra.proveedor = "A eleccion"
            compra.fullname = global.user.last_name+" "+global.user.first_name
            global.registerCompra(compra)

            setCompra({area: '',tipo: '',descripcion: '',lugar: '',fullname: '',
            compras: [],proveedor: '', date: ""})
            setInsumo({descripcion: '', cantidad: 0})
        }
        else {
            console.log(compra, global?.user)
            alert("Faltan datos para registrar la compra.")
        }
    }

    const proveedorSetReturner = (): string[] => {
        if(global) {
            const proveedores = global.compras.map(c => c.proveedor.trimEnd())
            const newSet = new Set(proveedores)
            const newArr = Array.from(newSet)
            return newArr
        }
        else return []
    }
    const solicitanteSetReturner = (): string[] => {
        if(global) {
            const nombres = global.compras.map(c => c.fullname)
            const newSet = new Set(nombres)
            const newArr = Array.from(newSet)
            return newArr
        }
        else return []
    }

    const descripcionChange = () => {
        if(!custom) {
            return(
                <div>
                    <h5 style={{margin: "2px"}}>Eliga el insumo: </h5>
                    <div>
                        <label htmlFor="">Insumo Personalizado</label>
                        <input type="checkbox" onChange={(e) => setCustom(e.target.checked )} checked={custom}/>
                    </div>
                    <div>
                        <label htmlFor="">Buscar: </label>
                        <input type='text' className='textfield-search' style={{width: "100px"}}
                        value={search} onChange={e => setSearch(e.target.value)}/>
                    </div> 
                    <select defaultValue={''} value={insumo.descripcion} className="data-div-select"
                    style={{width: "280px"}}
                    onChange={e => setInsumo({...insumo, descripcion: e.target.value})}>
                    <option value={''}>---</option>
                    {
                        filteredIns.map((i, index) => (
                            <option key={index} value={i.descripcion}>{i.descripcion}</option>
                        ))
                    }
                    </select>
                </div>
            )
        }
        else {
            return(
                <div>
                    <h5 style={{margin: "2px"}}>Descripcion: </h5>
                    {compra.tipo === "Insumo" && 
                    <div>
                        <label htmlFor="">Insumo Personalizado</label>
                        <input type="checkbox" onChange={(e) => setCustom(e.target.checked )} checked={custom}/>
                    </div>
                    }
                    <input type='text' className='textfield-search' style={{width: "280px"}}
                    value={insumo.descripcion} onChange={e => setInsumo({...insumo, descripcion: e.target.value})}/>
                </div>
            )
        }
    }

    const colorCheck = (compra: ICompra): string => {
        if(compra.aprobado) {
            return "#32CD32"
        }
        else if (compra.preaprobado) {
            return "#c4c42a"
        }
        else if(compra.anulado) {
            return "#FF0000"
        }
        else return "white"
    }

    const displayCompras = () => {
        
        if(display === 1) {
            return(
                <div>
                    <hr color='#3399ff' className='hr-line'/>
                    <div className='data-div-add'>
                        <h5 style={{margin: "2px"}}>Area*: </h5>
                        <select name="area" className='filter-sub' value={compra.area}
                        onChange={(e) => setCompra({...compra, area: e.target.value})}>
                            <option value={""}>---</option>
                            {areas.map((ar) => (
                                <option value={ar} key={ar}>{ar}</option>
                            ))}
                        </select>
                    </div>
                    {compra.area !== 'Logistica/Deposito' && (
                        <div className='data-div-add'>
                            <h5 style={{margin: "2px"}}>Fecha a entregar*: </h5>
                            <input type='date' id='date_start' className='date-input'
                            value={compra.date} onChange={e => setCompra({...compra, date: e.target.value})}/>
                        </div>
                    )}
                    {compra.area !== 'Logistica/Deposito' && (
                        <div className='data-div-add'>
                            <h5 style={{margin: "2px"}}>Lugar*: </h5>
                            <input type='text' className='textfield-search'
                            value={compra.lugar} onChange={e => setCompra({...compra, lugar: e.target.value})}/>
                        </div>
                    )}
                    <div className='data-div-add'>
                        <h5 style={{margin: "2px"}}>Proveedor sugerido: </h5>
                        <input type='text' className='textfield-search'
                        value={compra.proveedor} onChange={e => setCompra({...compra, proveedor: e.target.value})}/>
                    </div>
                    <div className='data-div-add'>
                        <h5>Descripcion / Motivo*: </h5>
                        <textarea value={compra.descripcion} className='texarea-details'
                        onChange={(e) => setCompra({...compra, descripcion: e.target.value})}/>
                    </div>
                    <hr color='#3399ff' className='hr-line'/>
                    {compra.area !== 'Logistica/Deposito' && (
                        <h4 className='title-Homepage'>Agregue los insumos/servicios</h4>
                    )}
                    {compra.area !== 'Logistica/Deposito' && (
                        <div className='data-div-add'>
                            <h5 style={{margin: "2px"}}>Tipo*: </h5>
                            <select name="area" className='filter-sub' value={compra.tipo}
                            onChange={(e) => setCompra({...compra, tipo: e.target.value})}>
                                <option value={""}>---</option>
                                <option value={"Servicio"}>Servicio</option>
                                <option value={"Insumo"}>Insumo</option>
                                <option value={"Maquinaria"}>Maquinaria</option>
                                <option value={"Equipamiento"}>Equipamiento</option>
                                <option value={"Indumentaria"}>Indumentaria</option>
                                <option value={"Racionamiento"}>Racionamiento/Cocina</option>
                            </select>
                        </div>
                    )}
                    {compra.area !== 'Logistica/Deposito' && (
                        <div className='data-div-add'>
                            {descripcionChange()}
                            <h5 style={{margin: "2px"}}>Cantidad: </h5>
                            <input type='number' className='textfield-search' style={{width: "80px"}}
                            value={insumo.cantidad} onChange={e => setInsumo({...insumo, cantidad: parseInt(e.target.value)})}/>
                            <button className='btn-small-logout' style={{width: "80px"}} onClick={() => addInsumo()}>
                                Agregar
                            </button>
                        </div>
                    )}
                    {compra.area === 'Logistica/Deposito' && (
                        <div className='data-div-add'>
                            <div>
                                <h5 style={{margin: "2px"}}>Mostrar ya solicitados: 
                                <input type="checkbox" checked={showComprados} onChange={(e) => setShowComprados(e.target.checked)}/>
                                </h5>
                            </div>
                            <div>
                                <h5 style={{margin: "2px"}}>Reparto: </h5>
                                <select name="area" className='filter-sub'
                                onChange={(e) => setSelectedReparto(parseInt(e.target.value))}>
                                    <option value={999}>---</option>
                                    {viajes.map((ar,i) => (
                                        <option value={i} key={i}>{ar.numero+"-"+ar.periodo}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}
                    {(compra.area === 'Logistica/Deposito' && selectedReparto < 999) && (
                        <div className='data-div-add'>
                            <h5 style={{margin: "2px"}}>Viaje: </h5>
                            <select name="area" className='filter-sub'
                            onChange={(e) => addInsumoV(e.target.value)}>
                                <option value={999}>---</option>
                                {showComprados ? 
                                    viajes[selectedReparto].viajes.map((ar) => (
                                        <option value={ar.viaje_id+"-"+ar.des} key={ar.viaje_id}>{ar.compra ? ar.viaje_id+"-"+ar.des+"*" : ar.viaje_id+"-"+ar.des}</option>
                                    ))
                                :
                                    viajes[selectedReparto].viajes.map((ar) => (
                                        !ar.compra && <option value={ar.viaje_id+"-"+ar.des} key={ar.viaje_id}>{ar.viaje_id+"-"+ar.des}</option>
                                    ))
                                }
                                {}
                            </select>
                        </div>
                    )}
                    <div>
                        <table style={{fontSize: "small", width: "100%"}}>
                            <tbody>
                                <tr>
                                    <th style={{border: "1px solid", width: "92%"}}>Descripcion</th>
                                    {compra.area !== 'Logistica/Deposito' && <th style={{border: "1px solid", width: "8%"}}>Cant</th>}
                                </tr>
                                {compra.compras.map((c,i) => (
                                <tr key={i} onClick={() => deleteInsumo(i)}>
                                    <th style={{border: "1px solid"}}>{c.descripcion}</th>
                                    {compra.area !== 'Logistica/Deposito' && <th style={{border: "1px solid"}}>{c.cantidad}</th>}
                                </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <hr color='#3399ff' className='hr-line'/>
                    <button className='btn-small-logout' style={{width: "80px", margin: "20px"}} onClick={() => registrarCompra()}>
                        Registrar
                    </button>
                </div>
            )
        }
        else if(display === 2 || display === 3) {
            return(
                <div style={{width: "400px", margin: "3px"}}>
                    <div>
                        <h4 className='title-Homepage'>Proveedor</h4>
                        <select value={proveedor} onChange={(e) => setProveedor(e.target.value)} style={{width: 200}}>
                            <option value={''}>---</option>
                            {proveedorSetReturner().map((p) => (
                                <option>{p}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <h4 className='title-Homepage'>Solicitante</h4>
                        <select value={fullnameF} onChange={(e) => setFullnameF(e.target.value)} style={{width: 200}}>
                            <option value={''}>---</option>
                            {solicitanteSetReturner().map((p) => (
                                <option>{p}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <h4 className='title-Homepage'>Area</h4>
                        <select value={areaF} onChange={(e) => setAreaF(e.target.value)} style={{width: 200}}>
                            <option value={''}>---</option>
                            {areas.map((p) => (
                                <option>{p}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <h4 className='title-Homepage'>Fecha Inicio</h4>
                        <input type='date' id='date_start' className='date-input'
                        value={filterDate.start} onChange={e => setFilterDate({...filterDate, start: e.target.value})}/>
                    </div>
                    <div>
                        <h4 className='title-Homepage'>Fecha Final</h4>
                        <input type='date' id='date_start' className='date-input'
                        value={filterDate.end} onChange={e => setFilterDate({...filterDate, end: e.target.value})}/>
                    </div>
                    <div style={{display: "flex", justifyContent: "center"}}>
                        <table style={{fontSize: "small", width: 380}}>
                            <tbody>
                                <tr>
                                    <th style={{border: "1px solid", width: "10%"}}>ID</th>
                                    <th style={{border: "1px solid", width: "22%"}}>Area</th>
                                    <th style={{border: "1px solid", width: "22%"}}>Fecha</th>
                                    <th style={{border: "1px solid", width: "22%"}}>Proveedor</th>
                                </tr>
                                {filteredCompra.map((c) => (
                                <tr style={{backgroundColor: colorCheck(c)}} key={c.compra_id}
                                onClick={() => window.location.href = "/compras/"+c.compra_id}>
                                    <th style={{border: "1px solid", width: "10%"}}>{c.nro}</th>
                                    <th style={{border: "1px solid", width: "22%"}}>{c.area}</th>
                                    <th style={{border: "1px solid", width: "22%"}}>{c.fecha.split("T")[0]}</th>
                                    <th style={{border: "1px solid", width: "22%"}}>{c.proveedor}</th>
                                </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                </div>
            )
        }
        else if(display === 4) {
            return (
                <div className='data-div-add'>
                    <h5 style={{margin: "2px"}}>Ingrese el Numero de Compra: </h5>
                    <input type='text' className='textfield-search'
                    value={nro} onChange={e => setNro(e.target.value)}/>
                    <button className='btn-export-pdf' onClick={() => {
                        global?.getUniqCompraNro(nro)
                        setNro("")
                    }}>Buscar</button>
                </div>
            )
        }
        else {
            return(
                <div>
                    <h4 className='title-Homepage'>Selecciona una opcion</h4>
                </div>
            )
        }
    }

    return (
        <div>
            <div>
                <Header />
                <div style={{marginBottom: "25px"}}>
                <h1 className='title-Homepage' >
                        Compras
                </h1>
                    <hr color='#3399ff' className='hr-line'/>
                    <div>
                        <select name="display" className='filter-sub'
                        onChange={(e)=>setDisplay(parseInt(e.target.value))}>
                            <option value={0}>---</option>
                            <option value={1}>Solicitar una Compra</option>
                            <option value={2}>Compras Pendientes</option>
                            <option value={3}>Compras Aprobadas o nulas</option>
                            <option value={4}>Buscar una Compra</option>
                        </select>
                    </div>
                    {displayCompras()}
                </div>
            </div>
        </div>
    )
}