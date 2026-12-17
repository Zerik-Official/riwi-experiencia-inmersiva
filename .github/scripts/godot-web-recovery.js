(function () {
	var coarse = false;
	try { coarse = window.matchMedia('(pointer: coarse)').matches; } catch (e) {}
	var low = false;
	try { low = window.localStorage.getItem('riwi_graphics_quality') === 'low'; } catch (e) {}
	var real = window.devicePixelRatio || 1;
	var cap = low ? 1 : (coarse ? 1.5 : 3);
	Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: function () { return Math.min(real, cap); } });

	var lockPointer = window.HTMLCanvasElement ? HTMLCanvasElement.prototype.requestPointerLock : null;
	if (lockPointer) {
		HTMLCanvasElement.prototype.requestPointerLock = function () {
			var element = this;
			var request;
			try { request = lockPointer.call(element, { unadjustedMovement: true }); } catch (e) { return lockPointer.call(element); }
			if (request && typeof request.catch === 'function') {
				return request.catch(function () { return lockPointer.call(element); });
			}
			return request;
		};
	}

	function probe() {
		var canvas = document.createElement('canvas');
		var gl = canvas.getContext('webgl2');
		var name = '';
		if (gl) {
			try {
				var info = gl.getExtension('WEBGL_debug_renderer_info');
				name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
			} catch (e) {}
			var lose = gl.getExtension('WEBGL_lose_context');
			if (lose) { lose.loseContext(); }
		}
		return { available: !!gl, gpu: name };
	}

	function showNotice(message, withButton, detail) {
		var box = document.createElement('div');
		box.setAttribute('style', 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;background:#171e4a;color:#fff;font-family:system-ui,sans-serif;text-align:center');
		var text = document.createElement('p');
		text.setAttribute('style', 'margin:0;max-width:28rem;font-size:16px;line-height:1.4');
		text.textContent = message;
		box.appendChild(text);
		if (detail) {
			var small = document.createElement('p');
			small.setAttribute('style', 'margin:0;max-width:28rem;font-size:12px;line-height:1.4;opacity:0.7');
			small.textContent = detail;
			box.appendChild(small);
		}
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
		var capability = probe();
		if (!capability.available) {
			showNotice('Tu navegador tiene WebGL2 desactivado. Suele pasar cuando la GPU falla varias veces: cierra el navegador por completo, vuelve a abrir esta página e inténtalo de nuevo.', true, 'chrome://gpu muestra el estado de WebGL2.');
			return;
		}
		window.setTimeout(function () {
			try { window.sessionStorage.removeItem('riwi_context_retry'); } catch (e) {}
		}, 30000);
		canvas.addEventListener('webglcontextlost', function (event) {
			event.preventDefault();
			var retried = false;
			try { retried = window.sessionStorage.getItem('riwi_context_retry') === '1'; } catch (e) {}
			try {
				window.localStorage.setItem('riwi_graphics_quality', 'low');
				window.sessionStorage.setItem('riwi_context_retry', '1');
			} catch (e) {}
			if (retried) {
				showNotice('La experiencia se detuvo porque la GPU de este dispositivo dejó de responder.', true, capability.gpu ? 'GPU: ' + capability.gpu : '');
			} else {
				showNotice('Reiniciando la experiencia con menos calidad...', false);
				window.setTimeout(function () { window.location.reload(); }, 600);
			}
		}, false);
	});
}());
