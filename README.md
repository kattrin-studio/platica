# platica
Formulario movimientos

El tipo «Ajuste de saldo» compara «Valor actual» con «Valor en el Excel» y calcula automáticamente el ajuste en COP. En cuentas y billeteras, una diferencia positiva es Entrada; en tarjetas y deudas, el sentido se invierte. La fila se guarda en «Movimientos» como tipo independiente, junto con ambos saldos y el efecto de caja.

Esta app no crea ni modifica pestañas de resumen como BILLETERAS o Dashboard; las fórmulas de esas pestañas deben incorporar los ajustes por separado.

Al registrar un aporte o compra/adquisición de inversión, se solicita la expectativa de rendimiento anual (%) vigente en ese momento. El porcentaje se guarda con el movimiento en la pestaña «Movimientos» y en el CSV exportado.

Las cuentas y listas personalizadas se guardan en la pestaña oculta «Catalogos» de la hoja activa de Google Sheets, dentro del Drive de la persona. Al iniciar sesión con la misma cuenta y seleccionar la misma hoja activa en otro dispositivo, se recuperan allí.
