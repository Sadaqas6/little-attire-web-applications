let cartService;

class ShoppingCartService {

    cart = {
        items:[],
        total:0
    };

    addToCart(productId)
    {
        const url = `${config.baseUrl}/cart/products/${productId}`;
        // const headers = userService.getHeaders();

        axios.post(url, {})// ,{headers})
            .then(response => {
                this.setCart(response.data);

                this.updateCartDisplay();
                alert("Item added to cart");
            })
            .catch(error => {

                const data = {
                    error: "Add to cart failed."
                };

                templateBuilder.append("error", data, "errors")
            })
    }

    setCart(data) {
        const safeData = data ?? { items: [], total: 0 };

        this.cart = {
            items: [],
            total: Number(safeData.total) || 0
        };

        const items = safeData.items ?? [];

        if (Array.isArray(items)) {
            this.cart.items = items;
        } else if (typeof items === "object") {
            this.cart.items = Object.values(items);
        }
    }

    loadCart()
    {


        const url = `${config.baseUrl}/cart`;

        axios.get(url)
            .then(response => {
                this.setCart(response.data)

                this.updateCartDisplay()

            })
            .catch(error => {

                const data = {
                    error: "Load cart failed."
                };

                templateBuilder.append("error", data, "errors")
            })

    }

loadCartPage()
{

        // templateBuilder.build("cart", this.cart, "main");

    const main = document.getElementById("main")
    main.innerHTML = "";

    // filter box
    let div = document.createElement("div");
    div.classList = "filter-box";
    main.appendChild(div);


    const contentDiv = document.createElement("div")
    contentDiv.id = "content";
    contentDiv.classList.add("content-form");

    // header
    const cartHeader = document.createElement("div")
    cartHeader.classList.add("cart-header")

    const h1 = document.createElement("h1")
    h1.innerText = "Cart";
    cartHeader.appendChild(h1);

    const button = document.createElement("button");
    button.classList.add("btn", "btn-danger")
    button.innerText = "Clear";
    button.addEventListener("click", () => this.clearCart());
    cartHeader.appendChild(button)

    contentDiv.appendChild(cartHeader)

    //  ADD ITEMS
    this.cart.items.forEach(item => {
        this.buildItem(item, contentDiv)
    });

    //  ADD CHECKOUT
    const footer = document.createElement("div");
    footer.style.marginTop = "20px";
    footer.style.textAlign = "right";

    const total = document.createElement("h3");
    const totalValue = this.cart.total || 0;
    total.innerText = `Total: $${totalValue.toFixed(2)}`;
    footer.appendChild(total);

    const checkoutBtn = document.createElement("button");
    checkoutBtn.classList.add("btn", "btn-success");
    checkoutBtn.innerText = "Checkout";

    checkoutBtn.addEventListener("click", () => this.checkout());

    footer.appendChild(checkoutBtn);

    contentDiv.appendChild(footer);

    main.appendChild(contentDiv);
}

    buildItem(item, parent)
    {
        let outerDiv = document.createElement("div");
        outerDiv.classList.add("cart-item");

        let div = document.createElement("div");
        outerDiv.appendChild(div);
        let h4 = document.createElement("h4")
        h4.innerText = item.product.name;
        div.appendChild(h4);

        let photoDiv = document.createElement("div");
        photoDiv.classList.add("photo")
        let img = document.createElement("img");
        img.src = `images/products/${item.product.imageUrl}`
        img.addEventListener("click", () => {
            showImageDetailForm(item.product.name, img.src)
        })
        photoDiv.appendChild(img)
        let priceH4 = document.createElement("h4");
        priceH4.classList.add("price");
        priceH4.innerText = `$${item.product.price}`;
        photoDiv.appendChild(priceH4);
        outerDiv.appendChild(photoDiv);

        let descriptionDiv = document.createElement("div");
        descriptionDiv.innerText = item.product.description;
        outerDiv.appendChild(descriptionDiv);

        let quantityDiv = document.createElement("div");

        // − button
        const minusBtn = document.createElement("button");
        minusBtn.innerText = "-";
        minusBtn.classList.add("btn", "btn-sm", "btn-secondary");
minusBtn.addEventListener("click", () => this.decreaseQuantity(item.product.productId));
        // Quantity text
        const qtyText = document.createElement("span");
        qtyText.style.margin = "0 10px";
        qtyText.innerText = item.quantity;

        // + button
        const plusBtn = document.createElement("button");
        plusBtn.innerText = "+";
        plusBtn.classList.add("btn", "btn-sm", "btn-success");
plusBtn.addEventListener("click", () => this.increaseQuantity(item.product.productId));
        // add to div
        quantityDiv.appendChild(minusBtn);
        quantityDiv.appendChild(qtyText);
        quantityDiv.appendChild(plusBtn);

        outerDiv.appendChild(quantityDiv);

        parent.appendChild(outerDiv);
    }

    increaseQuantity(productId)
    {
        const url = `${config.baseUrl}/cart/products/${productId}`;

        axios.post(url, {})
            .then(response => {
                this.setCart(response.data);
                this.updateCartDisplay();
                this.loadCartPage(); // refresh UI
            })
            .catch(error => {
                console.error("Increase failed", error);
            });
    }

    decreaseQuantity(productId)
    {
        const url = `${config.baseUrl}/cart/products/${productId}`;

        axios.delete(url)
            .then(response => {
                this.setCart(response.data);
                this.updateCartDisplay();
                this.loadCartPage(); // refresh UI
            })
            .catch(error => {
                console.error("Decrease failed", error);
            });
    }

    clearCart()
    {
        const url = `${config.baseUrl}/cart`;

        const headers = userService.getHeaders();

        axios.delete(url, { headers })
            .then(response => {
                this.setCart(response.data);

                this.updateCartDisplay()
                this.loadCartPage()
            })
            .catch(error => {
                console.error(error);

                const data = {
                    error: "Empty cart failed."
                };

                templateBuilder.append("error", data, "errors")
            })
    }

   updateCartDisplay() {
       let itemCount = 0;

       (this.cart.items || []).forEach(item => {
           itemCount += Number(item.quantity) || 0;
       });

       const cartControl = document.getElementById("cart-items");
       if (cartControl) {
           cartControl.innerText = itemCount;
       }
   }

checkout() {
        alert("Checkout works");
    }
}

document.addEventListener('DOMContentLoaded', () => {
    cartService = new ShoppingCartService();

    if(userService.isLoggedIn())
    {
        cartService.loadCart();
    }

});

