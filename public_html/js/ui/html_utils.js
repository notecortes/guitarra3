/**
 * Utilidad compartida para escapar cadenas dinámicas antes de insertarlas en HTML
 * y evitar vulnerabilidades XSS en vistas renderizadas con template literals.
 */

/**
 * Escapa caracteres especiales HTML (&, <, >, ", ') en cualquier valor escalar.
 *
 * @param {unknown} value Valor dinámico a sanear.
 * @returns {string} Cadena segura para interpolar en texto o atributos HTML.
 */
export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
