// Lightweight Element SDK stub for development
// Implements init(options), setConfig(partial), getConfig()
(function(){
	const STORAGE_KEY = 'resik_config_v1';
	let opts = {};
	let cfg = {};

	function load(){
		try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }catch(e){ return {}; }
	}

	function save(){
		try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); }catch(e){}
	}

	window.elementSdk = {
		init(options){
			opts = options || {};
			cfg = Object.assign({}, opts.defaultConfig || {}, load());
			save();
			try{
				if (typeof opts.onConfigChange === 'function') opts.onConfigChange(cfg);
			}catch(e){ console.error('elementSdk.onConfigChange error', e); }
			return { isOk: true };
		},

		setConfig(partial){
			cfg = Object.assign({}, cfg, partial || {});
			save();
			try{ if (opts && typeof opts.onConfigChange === 'function') opts.onConfigChange(cfg); }catch(e){ console.error('elementSdk.setConfig error', e); }
		},

		getConfig(){ return cfg; }
	};
})();
