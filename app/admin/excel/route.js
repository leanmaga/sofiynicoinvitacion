import {autorizado} from '../auth';
import {informe} from '../informe';
import * as XLSX from '@e965/xlsx';
export async function GET(){
  if(!await autorizado())return new Response(null,{status:401});
  const libro=XLSX.utils.book_new();
  for(const {titulo,columnas,filas} of await informe()){
    const hoja=XLSX.utils.aoa_to_sheet([columnas,...filas]);
    hoja['!cols']=[{wch:38},{wch:52},{wch:22}];
    XLSX.utils.book_append_sheet(libro,hoja,titulo);
  }
  return new Response(XLSX.write(libro,{bookType:'biff8',type:'buffer'}),{headers:{
    'Content-Type':'application/vnd.ms-excel','Content-Disposition':'attachment; filename="Sofi-y-Nico.xls"',
    'Cache-Control':'private, no-store'
  }});
}
