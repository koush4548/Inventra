const fs = require('fs');

const path = 'c:/Users/koush/OneDrive/Desktop/inventra/index.html';
let content = fs.readFileSync(path, 'utf8');

// Insert Signup Button
content = content.replace(
  '<button onclick="login()">Login</button>',
  '<button onclick="login()">Login</button>\n      <button onclick="signup()">Sign Up</button>'
);

// Add Window Onload and Signup function after let currentId = null;
const scriptStart = 'let currentId = null;';
const newVars = `let currentId = null;

    // AUTO LOGIN CHECK
    window.onload = () => {
      if (localStorage.getItem("token")) {
        document.getElementById('loginPage').style.display = "none";
        document.getElementById('app').style.display = "block";
        loadProducts();
      }
    };

    // SIGNUP
    async function signup() {
      let username = document.getElementById('user').value;
      let password = document.getElementById('pass').value;

      let res = await fetch("http://localhost:3000/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      let data = await res.text();
      alert(data);
    }
`;
content = content.replace(scriptStart, newVars);


// Change Login logic
const oldLogin = `// LOGIN
    function login() {
      if (document.getElementById('user').value === "admin" && document.getElementById('pass').value === "123") {
        document.getElementById('loginPage').style.display = "none";
        document.getElementById('app').style.display = "block";
        loadProducts();
      } else {
        alert("Invalid login");
      }
    }`;
const newLogin = `// LOGIN
    async function login() {
      let username = document.getElementById('user').value;
      let password = document.getElementById('pass').value;

      let res = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      let data = await res.json();

      if (data.message === "Login success") {
        localStorage.setItem("token", data.token);
        document.getElementById('loginPage').style.display = "none";
        document.getElementById('app').style.display = "block";
        loadProducts();
      } else {
        alert(data.message);
      }
    }`;
content = content.replace(oldLogin, newLogin);


// Change Logout
const oldLogout = `// LOGOUT
    function logout() {
      document.getElementById('app').style.display = "none";
      document.getElementById('loginPage').style.display = "flex";
    }`;
const newLogout = `// LOGOUT
    function logout() {
      localStorage.removeItem("token");
      document.getElementById('app').style.display = "none";
      document.getElementById('loginPage').style.display = "flex";
    }`;
content = content.replace(oldLogout, newLogout);


// Change loadProducts
const oldLoadProducts = `// LOAD PRODUCTS
    function loadProducts() {
      fetch("http://localhost:3000/products")
        .then(res => res.json())
        .then(data => {
          dataStore = data;
          display(data);
        });
    }`;
const newLoadProducts = `// LOAD PRODUCTS
    function loadProducts() {
      fetch("http://localhost:3000/products", {
        headers: { "Authorization": localStorage.getItem("token") }
      })
        .then(res => {
          if (!res.ok) { logout(); throw new Error("Unauthorized"); }
          return res.json();
        })
        .then(data => {
          dataStore = data;
          display(data);
        })
        .catch(console.error);
    }`;
content = content.replace(oldLoadProducts, newLoadProducts);


// Change addProduct
const oldAddProduct = `// ADD
    function addProduct() {
      fetch("http://localhost:3000/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: document.getElementById('name').value,
          quantity: document.getElementById('quantity').value,
          price: document.getElementById('price').value,
          warehouse: document.getElementById('warehouse').value
        })
      })`;
const newAddProduct = `// ADD
    function addProduct() {
      fetch("http://localhost:3000/add", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": localStorage.getItem("token")
        },
        body: JSON.stringify({
          name: document.getElementById('name').value,
          quantity: document.getElementById('quantity').value,
          price: document.getElementById('price').value,
          warehouse: document.getElementById('warehouse').value
        })
      })`;
content = content.replace(oldAddProduct, newAddProduct);


// Change deleteP
const oldDeleteP = `// DELETE
    function deleteP(id) {
      fetch("http://localhost:3000/delete/" + id, { method: "DELETE" })
        .then(loadProducts);
    }`;
const newDeleteP = `// DELETE
    function deleteP(id) {
      fetch("http://localhost:3000/delete/" + id, { 
        method: "DELETE",
        headers: { "Authorization": localStorage.getItem("token") }
      })
        .then(loadProducts);
    }`;
content = content.replace(oldDeleteP, newDeleteP);


// Change updateProduct
const oldUpdateProduct = `// UPDATE
    function updateProduct() {
      fetch("http://localhost:3000/update/" + currentId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: document.getElementById('name').value,
          quantity: document.getElementById('quantity').value,
          price: document.getElementById('price').value,
          warehouse: document.getElementById('warehouse').value
        })
      })`;
const newUpdateProduct = `// UPDATE
    function updateProduct() {
      fetch("http://localhost:3000/update/" + currentId, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": localStorage.getItem("token")
        },
        body: JSON.stringify({
          name: document.getElementById('name').value,
          quantity: document.getElementById('quantity').value,
          price: document.getElementById('price').value,
          warehouse: document.getElementById('warehouse').value
        })
      })`;
content = content.replace(oldUpdateProduct, newUpdateProduct);

fs.writeFileSync(path, content);
console.log('Successfully updated index.html');
