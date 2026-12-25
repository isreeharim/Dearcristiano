import Tribute from '../../tribute'
export default async function Letter({params}:{params:Promise<{id:string}>}){return <Tribute letter={(await params).id}/>}
