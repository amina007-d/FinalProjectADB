(function(){
  async function request(path, options){
    const token = window.ADB.storage.getToken();
    const headers = Object.assign(
      { "Content-Type": "application/json" },
      (options && options.headers) || {},
      token ? { "Authorization": "Bearer " + token } : {}
    );

    const res = await fetch(path, Object.assign({}, options||{}, { headers }));

    let data = null;
    const isJson = (res.headers.get("content-type")||"").includes("application/json");
    if(isJson){
      try{ data = await res.json(); } catch(e){ data = null; }
    }else{
      data = await res.text();
    }

    if(!res.ok){
      const message = (data && data.message) ? data.message : ("Request failed ("+res.status+")");
      const err = new Error(message);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  const api = {
    auth: {
      register: (payload)=>request("/auth/register",{method:"POST", body: JSON.stringify(payload)}),
      login: (payload)=>request("/auth/login",{method:"POST", body: JSON.stringify(payload)})
    },
    products: {
      list: ()=>request("/products"),
      get: (id)=>request("/products/"+encodeURIComponent(id)),
      create: (payload)=>request("/products",{method:"POST", body: JSON.stringify(payload)}),
      update: (id,payload)=>request("/products/"+encodeURIComponent(id),{method:"PUT", body: JSON.stringify(payload)}),
      remove: (id)=>request("/products/"+encodeURIComponent(id),{method:"DELETE"}),
      addReview: (id, payload)=>request("/products/"+encodeURIComponent(id)+"/reviews",{method:"POST", body: JSON.stringify(payload)}),
      deleteReview: (productId, reviewId)=>request("/products/"+encodeURIComponent(productId)+"/reviews/"+encodeURIComponent(reviewId),{method:"DELETE"}),
      decreaseStock: (id, payload)=>request("/products/"+encodeURIComponent(id)+"/decrease-stock",{method:"PATCH", body: JSON.stringify(payload)})
    },
    orders: {
      create: (payload)=>request("/orders",{method:"POST", body: JSON.stringify(payload)}),
      my: ()=>request("/orders/my"),
      markPaidAll: ()=>request("/orders/mark-paid",{method:"PATCH"}),
      updateStatus: (id, payload)=>request("/orders/"+encodeURIComponent(id)+"/status",{method:"PATCH", body: JSON.stringify(payload)}),
      deleteCancelled: ()=>request("/orders/cancelled",{method:"DELETE"}),
      remove: (id)=>request("/orders/"+encodeURIComponent(id),{method:"DELETE"})
    },
    stats: {
      topProducts: ()=>request("/stats/top-products")
    }
  };

  window.ADB = window.ADB || {};
  window.ADB.api = api;
})();
