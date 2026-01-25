import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currencyAr',
  standalone: true
})
export class CurrencyArPipe implements PipeTransform {
  /**
   * Formatea un número como moneda argentina
   * - Separador de miles: .
   * - Separador de decimales: ,
   * - No muestra ,00 si es entero
   * @param value El valor numérico
   * @param showSymbol Si mostrar el símbolo $ (default: true)
   * @param decimals Cantidad de decimales (default: 2, pero oculta ,00)
   */
  transform(value: number | null | undefined, showSymbol: boolean = true, decimals: number = 2): string {
    if (value === null || value === undefined) {
      return showSymbol ? '$0' : '0';
    }

    // Determinar si tiene decimales significativos
    const hasDecimals = value % 1 !== 0;
    const decimalPlaces = hasDecimals ? decimals : 0;

    // Formatear el número con locale argentino
    const formatted = value.toLocaleString('es-AR', {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces
    });

    return showSymbol ? `$${formatted}` : formatted;
  }
}
