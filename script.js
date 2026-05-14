document.addEventListener('DOMContentLoaded', function() {
    const clienteInput = document.getElementById('cliente');
    const presupuestoInput = document.getElementById('presupuesto');
    const btnCalcular = document.getElementById('btnCalcular');
    const erroresDiv = document.getElementById('errores');
    const resultadosDiv = document.getElementById('resultados');
    const tablaResultados = document.getElementById('tablaResultados');
    const resumenCliente = document.getElementById('resumenCliente');
    const totalClicsDiv = document.getElementById('totalClics');
    const sumaSpan = document.getElementById('sumaPorcentajes');

    const porcentajes = [
        document.getElementById('porc1'),
        document.getElementById('porc2'),
        document.getElementById('porc3'),
        document.getElementById('porc4'),
        document.getElementById('porc5')
    ];

    const cpcs = [
        document.getElementById('cpc1'),
        document.getElementById('cpc2'),
        document.getElementById('cpc3'),
        document.getElementById('cpc4'),
        document.getElementById('cpc5')
    ];

    const nombres = ['Google Ads', 'Facebook Ads', 'Instagram Ads', 'TikTok Ads', 'Email Marketing'];

    function actualizarSuma() {
        let suma = 0;
        for (let i = 0; i < porcentajes.length; i++) {
            if (porcentajes[i].value) {
                suma += parseFloat(porcentajes[i].value) || 0;
            }
        }
        sumaSpan.textContent = suma;
        return suma;
    }

    for (let i = 0; i < porcentajes.length; i++) {
        porcentajes[i].addEventListener('input', actualizarSuma);
    }

    function formatearCLP(valor) {
        return '$' + Math.round(valor).toLocaleString('es-CL');
    }

    function validar() {
        let errores = [];

        const nombreCliente = clienteInput.value.trim();
        if (nombreCliente === '') {
            errores.push('El nombre del cliente es obligatorio.');
        }

        const presupuesto = parseFloat(presupuestoInput.value);
        if (isNaN(presupuesto) || presupuesto <= 0) {
            errores.push('El presupuesto mensual total debe ser un número mayor que 0.');
        }

        let valoresPorcentajes = [];
        let valoresCpcs = [];

        for (let i = 0; i < porcentajes.length; i++) {
            let p = parseFloat(porcentajes[i].value);
            if (isNaN(p)) p = 0;
            valoresPorcentajes.push(p);
            
            if (isNaN(p) || p < 0 || p > 100) {
                errores.push('El % asignado al canal ' + (i+1) + ' (' + nombres[i] + ') debe estar entre 0 y 100.');
            }
        }

        for (let i = 0; i < cpcs.length; i++) {
            let c = parseFloat(cpcs[i].value);
            valoresCpcs.push(c);
            
            if (isNaN(c) || c <= 0) {
                errores.push('El CPC del canal ' + (i+1) + ' (' + nombres[i] + ') debe ser mayor que 0.');
            }
        }

        let sumaPorcentajes = 0;
        for (let i = 0; i < valoresPorcentajes.length; i++) {
            if (!isNaN(valoresPorcentajes[i])) {
                sumaPorcentajes += valoresPorcentajes[i];
            }
        }

        if (Math.abs(sumaPorcentajes - 100) > 0.01) {
            errores.push('Los porcentajes deben sumar 100% (actual: ' + sumaPorcentajes + '%).');
        }

        return { errores, presupuesto, nombreCliente, valoresPorcentajes, valoresCpcs };
    }

    function calcular() {
        erroresDiv.innerHTML = '';
        
        const validacion = validar();
        
        if (validacion.errores.length > 0) {
            for (let i = 0; i < validacion.errores.length; i++) {
                const p = document.createElement('p');
                p.textContent = '• ' + validacion.errores[i];
                erroresDiv.appendChild(p);
            }
            resultadosDiv.style.display = 'none';
            return;
        }

        const presupuesto = validacion.presupuesto;
        const nombreCliente = validacion.nombreCliente;
        const porcentajesVal = validacion.valoresPorcentajes;
        const cpcsVal = validacion.valoresCpcs;

        let resultados = [];
        let totalClics = 0;

        for (let i = 0; i < nombres.length; i++) {
            const monto = presupuesto * (porcentajesVal[i] / 100);
            const clics = Math.floor(monto / cpcsVal[i]);
            totalClics += clics;
            
            resultados.push({
                nombre: nombres[i],
                monto: monto,
                clics: clics,
                porcentaje: porcentajesVal[i],
                cpc: cpcsVal[i]
            });
        }

        let maxClics = 0;
        for (let i = 0; i < resultados.length; i++) {
            if (resultados[i].clics > maxClics) {
                maxClics = resultados[i].clics;
            }
        }

        tablaResultados.innerHTML = '';

        for (let i = 0; i < resultados.length; i++) {
            const r = resultados[i];
            
            let categoria = '';
            if (r.clics === maxClics && maxClics > 0) {
                categoria = 'Canal Estrella ⭐';
            } else if (r.clics >= totalClics * 0.2) {
                categoria = 'Canal Principal 🔥';
            } else if (r.clics >= totalClics * 0.1) {
                categoria = 'Canal Secundario 📌';
            } else {
                categoria = 'Canal Marginal ⚪';
            }

            const fila = document.createElement('tr');
            if (r.clics === maxClics && maxClics > 0) {
                fila.style.background = '#fff1e0';
                fila.style.fontWeight = 'bold';
            }
            
            const tdNombre = document.createElement('td');
            tdNombre.textContent = r.nombre;
            fila.appendChild(tdNombre);
            
            const tdMonto = document.createElement('td');
            tdMonto.textContent = formatearCLP(r.monto);
            fila.appendChild(tdMonto);
            
            const tdClics = document.createElement('td');
            tdClics.textContent = r.clics.toLocaleString('es-CL');
            fila.appendChild(tdClics);
            
            const tdCategoria = document.createElement('td');
            tdCategoria.textContent = categoria;
            fila.appendChild(tdCategoria);
            
            tablaResultados.appendChild(fila);
        }

        resumenCliente.innerHTML = '<strong>Cliente:</strong> ' + nombreCliente + ' | <strong>Presupuesto:</strong> ' + formatearCLP(presupuesto);
        totalClicsDiv.innerHTML = '📊 Total de clics estimados del mes: <strong>' + totalClics.toLocaleString('es-CL') + '</strong> clics';
        
        resultadosDiv.style.display = 'block';
        resultadosDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    btnCalcular.addEventListener('click', calcular);
    actualizarSuma();
});