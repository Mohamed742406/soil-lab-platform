/* ExcelJS browser fix — must be before exceljs loads */
      if(typeof global==='undefined'){window.global=window;}
      if(typeof process==='undefined'){window.process={env:{}};}
    