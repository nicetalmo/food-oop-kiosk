import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

class FoodADT {
    constructor(name, price, quantity = 1) {
        if (new.target === FoodADT) {
            throw new Error("FoodADT는 직접 생성할 수 없습니다.");
        }
        this.name = name;
        this.price = price;
        this.quantity = quantity;
    }

    introduce() {
        throw new Error("introduce()는 하위 클래스에서 구현해야 합니다.");
    }

    prepare() {
        throw new Error("prepare()는 하위 클래스에서 구현해야 합니다.");
    }

    calculateTotal() {
        throw new Error("calculateTotal()은 하위 클래스에서 구현해야 합니다.");
    }
}

class Food extends FoodADT {
    introduce() {
        return `${this.name} ${this.quantity}개`;
    }

    prepare() {
        return `[${this.name}] 기본 방식으로 준비합니다.`;
    }

    calculateTotal() {
        return this.price * this.quantity;
    }
}

class Burger extends Food {
    constructor(name, price, quantity, hasCheese) {
        super(name, price, quantity);
        this.hasCheese = hasCheese;
    }

    prepare() {
        return this.hasCheese
            ? `[${this.name}] 패티를 굽고 치즈를 추가해 버거를 준비합니다.`
            : `[${this.name}] 패티를 굽고 기본 버거를 준비합니다.`;
    }

    calculateTotal() {
        const extra = this.hasCheese ? 500 : 0;
        return (this.price + extra) * this.quantity;
    }
}

class Pizza extends Food {
    constructor(name, price, quantity, topping) {
        super(name, price, quantity);
        this.topping = topping;
    }

    prepare() {
        return `[${this.name}] 도우를 펴고 '${this.topping}' 토핑을 올려 굽습니다.`;
    }

    calculateTotal() {
        const extra = this.topping !== "기본" ? 1000 : 0;
        return (this.price + extra) * this.quantity;
    }
}

class Drink extends Food {
    constructor(name, price, quantity, size) {
        super(name, price, quantity);
        this.size = size;
    }

    prepare() {
        return `[${this.name}] ${this.size} 사이즈 컵에 얼음을 담고 음료를 준비합니다.`;
    }

    calculateTotal() {
        let extra = 0;
        if (this.size === "L") extra = 700;
        if (this.size === "S") extra = -500;
        return (this.price + extra) * this.quantity;
    }
}

const menuData = [
    { id: "burger", type: "Burger", name: "불고기버거", price: 5000, emoji: "🍔" },
    { id: "pizza", type: "Pizza", name: "페퍼로니피자", price: 18000, emoji: "🍕" },
    { id: "drink", type: "Drink", name: "콜라", price: 2000, emoji: "🥤" },
];

function formatWon(value) {
    return `${value.toLocaleString()}원`;
}

function App() {
    const [selectedMenu, setSelectedMenu] = useState(menuData[0]);
    const [quantity, setQuantity] = useState(1);
    const [hasCheese, setHasCheese] = useState(true);
    const [topping, setTopping] = useState("치즈크러스트");
    const [size, setSize] = useState("L");
    const [cart, setCart] = useState([]);
    const [receipt, setReceipt] = useState(null);

    function createFoodObject(menu) {
        if (menu.type === "Burger") {
            return new Burger(menu.name, menu.price, quantity, hasCheese);
        }
        if (menu.type === "Pizza") {
            return new Pizza(menu.name, menu.price, quantity, topping);
        }
        return new Drink(menu.name, menu.price, quantity, size);
    }

    function addToCart() {
        const food = createFoodObject(selectedMenu);
        const item = {
            id: Date.now(),
            type: selectedMenu.type,
            emoji: selectedMenu.emoji,
            name: food.name,
            quantity: food.quantity,
            prepareMessage: food.prepare(),
            total: food.calculateTotal(),
            option:
                selectedMenu.type === "Burger"
                    ? hasCheese
                        ? "치즈 추가"
                        : "기본"
                    : selectedMenu.type === "Pizza"
                        ? topping
                        : `${size} 사이즈`,
        };

        setCart([...cart, item]);
        setQuantity(1);
    }

    function removeItem(id) {
        setCart(cart.filter((item) => item.id !== id));
    }

    const grandTotal = useMemo(
        () => cart.reduce((sum, item) => sum + item.total, 0),
        [cart]
    );

    function checkout() {
        if (cart.length === 0) return;

        setReceipt({
            orderNumber: Math.floor(1000 + Math.random() * 9000),
            items: cart,
            total: grandTotal,
        });

        setCart([]);
    }

    return (
        <main className="min-h-screen bg-yellow-50 text-gray-900">
            <header className="bg-red-600 px-8 py-6 text-white shadow-xl">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-yellow-200">OOP POLYMORPHISM KIOSK</p>
                        <h1 className="text-4xl font-black">🍔 Food Order Kiosk</h1>
                    </div>
                    <div className="rounded-2xl bg-yellow-300 px-5 py-3 text-xl font-black text-red-700">
                        주문하기
                    </div>
                </div>
            </header>

            <section className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-[1.4fr_1fr]">
                <div>
                    <h2 className="mb-4 text-3xl font-black text-red-700">메뉴 선택</h2>

                    <div className="grid gap-5 md:grid-cols-3">
                        {menuData.map((menu) => (
                            <button
                                key={menu.id}
                                onClick={() => setSelectedMenu(menu)}
                                className={`rounded-3xl border-4 p-6 text-left shadow-lg transition hover:-translate-y-1 ${selectedMenu.id === menu.id
                                        ? "border-red-600 bg-red-600 text-white"
                                        : "border-yellow-300 bg-white"
                                    }`}
                            >
                                <div className="text-6xl">{menu.emoji}</div>
                                <h3 className="mt-4 text-2xl font-black">{menu.name}</h3>
                                <p className="mt-2 text-xl font-bold">{formatWon(menu.price)}</p>
                                <p className="mt-3 text-sm">
                                    {menu.type} 클래스의 오버라이딩 메서드 실행
                                </p>
                            </button>
                        ))}
                    </div>

                    <div className="mt-6 rounded-3xl border-4 border-yellow-300 bg-white p-6 shadow-lg">
                        <h2 className="text-2xl font-black text-red-700">옵션 선택</h2>

                        <div className="mt-5">
                            <p className="mb-2 font-bold">수량</p>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="h-12 w-12 rounded-full bg-red-600 text-2xl font-black text-white"
                                >
                                    -
                                </button>
                                <span className="text-3xl font-black">{quantity}</span>
                                <button
                                    onClick={() => setQuantity(quantity + 1)}
                                    className="h-12 w-12 rounded-full bg-red-600 text-2xl font-black text-white"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {selectedMenu.type === "Burger" && (
                            <label className="mt-5 flex items-center gap-3 text-lg font-bold">
                                <input
                                    type="checkbox"
                                    checked={hasCheese}
                                    onChange={(e) => setHasCheese(e.target.checked)}
                                    className="h-5 w-5"
                                />
                                치즈 추가 (+500원)
                            </label>
                        )}

                        {selectedMenu.type === "Pizza" && (
                            <div className="mt-5">
                                <p className="mb-2 font-bold">토핑</p>
                                <select
                                    value={topping}
                                    onChange={(e) => setTopping(e.target.value)}
                                    className="w-full rounded-xl border-2 border-red-300 p-3"
                                >
                                    <option>기본</option>
                                    <option>치즈크러스트</option>
                                    <option>페퍼로니 추가</option>
                                    <option>불고기 토핑</option>
                                </select>
                            </div>
                        )}

                        {selectedMenu.type === "Drink" && (
                            <div className="mt-5">
                                <p className="mb-2 font-bold">사이즈</p>
                                <div className="flex gap-3">
                                    {["S", "M", "L"].map((s) => (
                                        <button
                                            key={s}
                                            onClick={() => setSize(s)}
                                            className={`rounded-xl px-6 py-3 font-black ${size === s
                                                    ? "bg-red-600 text-white"
                                                    : "bg-yellow-200 text-red-700"
                                                }`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button
                            onClick={addToCart}
                            className="mt-6 w-full rounded-2xl bg-yellow-300 py-4 text-2xl font-black text-red-700 shadow hover:bg-yellow-400"
                        >
                            장바구니 담기
                        </button>
                    </div>
                </div>

                <aside className="rounded-3xl border-4 border-red-600 bg-white p-6 shadow-xl">
                    <h2 className="text-3xl font-black text-red-700">🧾 주문 내역</h2>

                    {cart.length === 0 ? (
                        <p className="mt-8 rounded-2xl bg-yellow-100 p-6 text-center font-bold text-gray-500">
                            아직 담긴 메뉴가 없습니다.
                        </p>
                    ) : (
                        <div className="mt-5 space-y-4">
                            {cart.map((item) => (
                                <div key={item.id} className="rounded-2xl border-2 border-yellow-300 p-4">
                                    <div className="flex justify-between">
                                        <div>
                                            <p className="text-xl font-black">
                                                {item.emoji} {item.name}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                {item.option} / {item.quantity}개
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="rounded-lg bg-red-600 px-3 py-1 font-bold text-white"
                                        >
                                            삭제
                                        </button>
                                    </div>

                                    <p className="mt-3 text-sm text-gray-600">{item.prepareMessage}</p>
                                    <p className="mt-2 text-right text-xl font-black text-red-700">
                                        {formatWon(item.total)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="mt-6 rounded-2xl bg-yellow-300 p-5 text-right">
                        <p className="font-bold text-red-700">총 결제 금액</p>
                        <p className="text-4xl font-black text-red-700">{formatWon(grandTotal)}</p>
                    </div>

                    <button
                        onClick={checkout}
                        className="mt-5 w-full rounded-2xl bg-red-600 py-4 text-2xl font-black text-white shadow hover:bg-red-700"
                    >
                        결제하기
                    </button>

                    <button
                        onClick={() => setCart([])}
                        className="mt-3 w-full rounded-2xl border-2 border-red-600 py-3 font-black text-red-600"
                    >
                        전체 비우기
                    </button>
                </aside>
            </section>

            {receipt && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/60 p-5">
                    <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
                        <h2 className="text-3xl font-black text-red-700">결제 완료</h2>
                        <p className="mt-2 font-bold">주문번호: #{receipt.orderNumber}</p>

                        <div className="mt-5 space-y-2">
                            {receipt.items.map((item) => (
                                <div key={item.id} className="flex justify-between border-b py-2">
                                    <span>
                                        {item.name} x {item.quantity}
                                    </span>
                                    <span className="font-bold">{formatWon(item.total)}</span>
                                </div>
                            ))}
                        </div>

                        <p className="mt-5 text-right text-2xl font-black text-red-700">
                            총액: {formatWon(receipt.total)}
                        </p>

                        <button
                            onClick={() => setReceipt(null)}
                            className="mt-6 w-full rounded-2xl bg-red-600 py-3 font-black text-white"
                        >
                            확인
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}

createRoot(document.getElementById("root")).render(<App />);