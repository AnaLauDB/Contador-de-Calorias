/**
 * # Calorie Counter App
 *
 * Este módulo implementa un **contador de calorías interactivo** que permite:
 * - Registrar comidas (desayuno, almuerzo, cena, snacks).
 * - Registrar ejercicio.
 * - Establecer un presupuesto calórico.
 * - Calcular calorías consumidas, gastadas y mostrar el resultado como **superávit o déficit**.
 *
 * ---
 * ## Referencias
 * - Usa la metodología de documentación tipo **Dartdoc** adaptada a JavaScript.
 * - {@link https://dart.dev/tools/dartdoc Dartdoc Official Docs}
 * - {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript JavaScript MDN Docs}
 *
 * ---
 */
const calorieCounter = document.getElementById('calorie-counter');
const budgetNumberInput = document.getElementById('budget');
const entryDropdown = document.getElementById('entry-dropdown');
const addEntryButton = document.getElementById('add-entry');
const clearButton = document.getElementById('clear');
const output = document.getElementById('output');
let isError = false;

/**
 * ## cleanInputString
 *
 * Elimina caracteres no válidos de una cadena de entrada, como `+`, `-` o espacios en blanco.
 *
 * @param {string} str - Cadena de texto a limpiar.
 * @returns {string} - Cadena sin caracteres no permitidos.
 *
 * ---
 * ### Ejemplo
 * ```js
 * cleanInputString("  200+ ") // "200"
 * ```
 */
function cleanInputString(str) {
    const regex = /[+-\s]/g;
    return str.replace(regex, '');
}

/**
 * ## isInvalidInput
 *
 * Verifica si una cadena contiene notación científica como `1e10`,
 * lo cual no es permitido en este contador.
 *
 * @param {string} str - Cadena a validar.
 * @returns {Array|null} - Retorna coincidencia encontrada o `null` si es válido.
 *
 * @example
 * ```js
 * isInvalidInput("12e5"); // ["12e5"]
 * isInvalidInput("200");  // null
 * ```
 */
function isInvalidInput(str) {
    const regex = /\d+e\d+/i;
    return str.match(regex);
}

/**
 * ## addEntry
 *
 * Crea dinámicamente un nuevo campo de entrada para registrar comidas o ejercicio.
 * Inserta un par de inputs (nombre + calorías).
 *
 * ---
 * @sideeffect Inserta HTML en el contenedor correspondiente.
 *
 * @example
 * ```js
 * addEntry(); // agrega un nuevo input dentro de "breakfast", "lunch", etc.
 * ```
 */
function addEntry() {
    const targetInputContainer = document.querySelector(`#${entryDropdown.value} .input-container`);
    const entryNumber = targetInputContainer.querySelectorAll('input[type="text"]').length + 1;
    const HTMLString = `
  <label for="${entryDropdown.value}-${entryNumber}-name">Entry ${entryNumber} Name</label>
  <input type="text" id="${entryDropdown.value}-${entryNumber}-name" placeholder="Name" />
  <label for="${entryDropdown.value}-${entryNumber}-calories">Entry ${entryNumber} Calories</label>
  <input
    type="number"
    min="0"
    id="${entryDropdown.value}-${entryNumber}-calories"
    placeholder="Calories"
  />`;
    targetInputContainer.insertAdjacentHTML('beforeend', HTMLString);
}

/**
 * ## calculateCalories
 *
 * Evento principal que:
 * 1. Obtiene todos los valores ingresados.
 * 2. Valida entradas.
 * 3. Calcula el total de calorías consumidas, quemadas y presupuesto.
 * 4. Muestra en pantalla si hay **superávit o déficit** calórico.
 *
 * ---
 * @param {Event} e - Evento `submit` del formulario.
 * @returns {void}
 *
 * @throws {Error} Si existe entrada inválida (notación científica).
 *
 * @example
 * ```js
 * calorieCounter.addEventListener("submit", calculateCalories);
 * ```
 */
function calculateCalories(e) {
    e.preventDefault();
    isError = false;

    const breakfastNumberInputs = document.querySelectorAll("#breakfast input[type='number']");
    const lunchNumberInputs = document.querySelectorAll("#lunch input[type='number']");
    const dinnerNumberInputs = document.querySelectorAll("#dinner input[type='number']");
    const snacksNumberInputs = document.querySelectorAll("#snacks input[type='number']");
    const exerciseNumberInputs = document.querySelectorAll("#exercise input[type='number']");

    const breakfastCalories = getCaloriesFromInputs(breakfastNumberInputs);
    const lunchCalories = getCaloriesFromInputs(lunchNumberInputs);
    const dinnerCalories = getCaloriesFromInputs(dinnerNumberInputs);
    const snacksCalories = getCaloriesFromInputs(snacksNumberInputs);
    const exerciseCalories = getCaloriesFromInputs(exerciseNumberInputs);
    const budgetCalories = getCaloriesFromInputs([budgetNumberInput]);

    if (isError) {
        return;
    }

    const consumedCalories = breakfastCalories + lunchCalories + dinnerCalories + snacksCalories;
    const remainingCalories = budgetCalories - consumedCalories + exerciseCalories;
    const surplusOrDeficit = remainingCalories < 0 ? 'Surplus' : 'Deficit';
    output.innerHTML = `
  <span class="${surplusOrDeficit.toLowerCase()}">${Math.abs(remainingCalories)} Calorie ${surplusOrDeficit}</span>
  <hr>
  <p>${budgetCalories} Calories Budgeted</p>
  <p>${consumedCalories} Calories Consumed</p>
  <p>${exerciseCalories} Calories Burned</p>
  `;

    output.classList.remove('hide');
}

/**
 * ## getCaloriesFromInputs
 *
 * Procesa una lista de inputs numéricos, valida sus valores y calcula el total.
 *
 * ---
 * @param {NodeList|Array<HTMLInputElement>} list - Lista de inputs a procesar.
 * @returns {number|null} - Total de calorías o `null` si hubo error.
 *
 * @throws {Error} Si el valor contiene notación científica.
 *
 * @example
 * ```js
 * getCaloriesFromInputs(document.querySelectorAll("#breakfast input"));
 * ```
 */
function getCaloriesFromInputs(list) {
    let calories = 0;

    for (const item of list) {
        const currVal = cleanInputString(item.value);
        const invalidInputMatch = isInvalidInput(currVal);

        if (invalidInputMatch) {
            alert(`Invalid Input: ${invalidInputMatch[0]}`);
            isError = true;
            return null;
        }
        calories += Number(currVal);
    }
    return calories;
}

/**
 * ## clearForm
 *
 * Restablece el formulario:
 * - Limpia todos los campos.
 * - Reinicia el presupuesto.
 * - Oculta la salida de resultados.
 *
 * @returns {void}
 *
 * @example
 * ```js
 * clearForm();
 * ```
 */
function clearForm() {
    const inputContainers = Array.from(document.querySelectorAll('.input-container'));

    for (const container of inputContainers) {
        container.innerHTML = '';
    }

    budgetNumberInput.value = '';
    output.innerText = '';
    output.classList.add('hide');
}

// Eventos principales
addEntryButton.addEventListener("click", addEntry);
calorieCounter.addEventListener("submit", calculateCalories);
