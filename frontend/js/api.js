
(function(){
  function getToken(){
    return localStorage.getItem("token") || "";
  }
  function setToken(t){
    if(t) localStorage.setItem("token", t);
    else localStorage.removeItem("token");
  }
  function parseJwt(token){
    try{
      const part = token.split(".")[1];
      const json = atob(part.replace(/-/g,'+').replace(/_/g,'/'));
      return JSON.parse(decodeURIComponent(Array.prototype.map.call(json, c => '%' + ('00'+c.charCodeAt(0).toString(16)).slice(-2)).join('')));
    }catch(e){
      return null;
    }
  }
  function getUser(){
    const t = getToken();
    if(!t) return null;
    return parseJwt(t);
  }
  async function apiFetch(path, options){
    options = options || {};
    const headers = options.headers || {};
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
    const t = getToken();
    if(t) headers["Authorization"] = "Bearer " + t;
    options.headers = headers;

    const res = await fetch(path, options);
    let data = null;
    const ct = res.headers.get("content-type") || "";
    if(ct.includes("application/json")){
      data = await res.json().catch(()=>null);
    }else{
      data = await res.text().catch(()=>null);
    }
    if(!res.ok){
      const msg = (data && data.message) ? data.message : ("HTTP " + res.status);
      const err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  window.API = {
    apiFetch,
    getToken,
    setToken,
    getUser
  };
})();
