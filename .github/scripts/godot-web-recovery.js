(function () {
	var coarse = false;
	try { coarse = window.matchMedia('(pointer: coarse)').matches; } catch (e) {}
	var low = false;
	try { low = window.localStorage.getItem('riwi_low_quality') === '1'; } catch (e) {}
	var real = window.devicePixelRatio || 1;
	var cap = low ? 1 : (coarse ? 1.5 : 3);
	Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: function () { return Math.min(real, cap); } });

	function showNotice(message, withButton) {
		var box = document.createElement('div');
		box.setAttribute('style', 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;background:#171e4a;color:#fff;font-family:system-ui,sans-serif;text-align:center');
		var text = document.createElement('p');
		text.setAttribute('style', 'margin:0;max-width:28rem;font-size:16px;line-height:1.4');
		text.textContent = message;
		box.appendChild(text);
		if (withButton) {
			var button = document.createElement('button');
			button.setAttribute('style', 'min-height:44px;padding:0 24px;border:0;border-radius:999px;background:#6b5ce7;color:#fff;font-size:15px;font-weight:700');
			button.textContent = 'Reintentar';
			button.addEventListener('click', function () { window.location.reload(); });
			box.appendChild(button);
		}
		document.body.appendChild(box);
	}

	window.addEventListener('DOMContentLoaded', function () {
		var canvas = document.getElementById('canvas');
		if (!canvas) { return; }
		window.setTimeout(function () {
			try { window.sessionStorage.removeItem('riwi_context_retry'); } catch (e) {}
		}, 30000);
		canvas.addEventListener('webglcontextlost', function (event) {
			event.preventDefault();
			var retried = false;
			try { retried = window.sessionStorage.getItem('riwi_context_retry') === '1'; } catch (e) {}
			try {
				window.localStorage.setItem('riwi_low_quality', '1');
				window.sessionStorage.setItem('riwi_context_retry', '1');
			} catch (e) {}
			if (retried) {
				showNotice('La experiencia se detuvo porque este dispositivo se quedó sin memoria gráfica.', true);
			} else {
				showNotice('Reiniciando la experiencia con menos calidad...', false);
				window.setTimeout(function () { window.location.reload(); }, 600);
			}
		}, false);
	});
}());
