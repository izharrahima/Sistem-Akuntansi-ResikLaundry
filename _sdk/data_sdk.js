// Lightweight local data SDK for development
// Implements init(handler), create(record), delete(record) using localStorage
(function(){
	const STORAGE_KEY = 'resik_records_v1';
	let handler = null;

	function load(){
		try{
			const raw = localStorage.getItem(STORAGE_KEY);
			const arr = raw ? JSON.parse(raw) : [];
			return Array.isArray(arr) ? arr : [];
		}catch(e){ return []; }
	}

	function save(arr){
		try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); }catch(e){}
	}

	function ensureIds(arr){
		return arr.map(r => { if (!r.__backendId) r.__backendId = (r.id ? r.id : 'LOCAL_' + Date.now() + '_' + Math.floor(Math.random()*1000)); return r; });
	}

	window.dataSdk = {
		async init(h){
			handler = h;
			const data = ensureIds(load());
			try{ if (handler && typeof handler.onDataChanged === 'function') handler.onDataChanged(data); }catch(e){}
			return { isOk: true };
		},

		async create(record){
			try{
				const arr = load();
				const toSave = Object.assign({}, record);
				toSave.__backendId = 'LOCAL_' + Date.now() + '_' + Math.floor(Math.random()*1000);
				arr.push(toSave);
				save(arr);
				try{ if (handler && typeof handler.onDataChanged === 'function') handler.onDataChanged(ensureIds(arr)); }catch(e){}
				return { isOk: true, data: toSave };
			}catch(e){ return { isOk: false, error: e }; }
		},

		async delete(record){
			try{
				const arr = load();
				const idToRemove = record.__backendId || record.id;
				const filtered = arr.filter(r => (r.__backendId || r.id) !== idToRemove);
				save(filtered);
				try{ if (handler && typeof handler.onDataChanged === 'function') handler.onDataChanged(ensureIds(filtered)); }catch(e){}
				return { isOk: true };
			}catch(e){ return { isOk: false, error: e }; }
		}
	};
})();
