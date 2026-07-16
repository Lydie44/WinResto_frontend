const API_URL = 'http://localhost:8000/api';

// ========== TYPES ==========
export interface User {
    id: number;
    name: string;
    email: string;
    first_name: string;
    last_name: string;
}

export interface Table {
    id: number;
    number: string;
    name?: string;          
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    zone?: string | { id: number; name: string }; 
    zone_id?: number;       
    capacity?: number;
    seats?: number;         
    created_at?: string;
    updated_at?: string;
}
export interface Category {
    id: number;
    name: string;
    description?: string;
    dishes_count?: number;
    created_at?: string;
    updated_at?: string;
}

export interface Dish {
    id: number;
    name: string;
    description?: string;
    price: number;
    category_id: number;
    category?: Category;
    is_active: boolean;
    photo?: string;
    created_at?: string;
    updated_at?: string;
}

export interface OrderItem {
    id: number;
    order_id: number;
    dish_id: number;
    quantity: number;
    price: number;
    subtotal: number;
    notes?: string;
    status?: 'pending' | 'preparing' | 'ready' | 'served';
    dish?: Dish;
    created_at?: string;
    updated_at?: string;
}

export interface Order {
    id: number;
    table_id: number;
    user_id: number;
    status: 'pending' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
    total: number;
    notes?: string;
    table?: Table;
    user?: User;
    items?: OrderItem[];
    created_at?: string;
    updated_at?: string;
}

export interface Stats {
    total_orders: number;
    pending_orders: number;
    today_orders: number;
    total_revenue: number;
}

export interface LoginResponse {
    success: boolean;
    message: string;
    user: User;
    token: string;
}

export interface ApiError {
    success: boolean;
    message: string;
    errors?: Record<string, string[]>;
}

// ========== API SERVICE ==========
export const waiterApi = {
    // ============================================
    // AUTHENTIFICATION
    // ============================================
    
    register: async (data: {
        first_name: string;
        last_name: string;
        email: string;
        password: string;
        phone?: string;
    }): Promise<LoginResponse> => {
        const response = await fetch(`${API_URL}/waiter/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            const error: ApiError = result;
            throw new Error(error.message || 'Erreur d\'inscription');
        }

        return result;
    },

    login: async (email: string, password: string): Promise<LoginResponse> => {
        const response = await fetch(`${API_URL}/waiter/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (!response.ok) {
            const error: ApiError = result;
            throw new Error(error.message || 'Erreur de connexion');
        }

        return result;
    },

    logout: async (token: string): Promise<any> => {
        const response = await fetch(`${API_URL}/waiter/logout`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return response.json();
    },

    getMe: async (token: string): Promise<User> => {
        const response = await fetch(`${API_URL}/waiter/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!response.ok) {
            throw new Error('Token invalide');
        }
        
        const result = await response.json();
        return result.user || result;
    },

    // ============================================
    // TABLES
    // ============================================
    
    getTables: async (token: string): Promise<Table[]> => {
        const response = await fetch(`${API_URL}/waiter/tables`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    getTable: async (token: string, id: number): Promise<Table> => {
        const response = await fetch(`${API_URL}/waiter/tables/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    updateTableStatus: async (token: string, tableId: number, status: string): Promise<Table> => {
        const response = await fetch(`${API_URL}/waiter/tables/${tableId}/status`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });
        return response.json();
    },

    // ============================================
    // CATEGORIES
    // ============================================
    
    getCategories: async (token: string): Promise<Category[]> => {
        const response = await fetch(`${API_URL}/waiter/categories`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    getCategoryDishes: async (token: string, categoryId: number): Promise<Dish[]> => {
        const response = await fetch(`${API_URL}/waiter/categories/${categoryId}/dishes`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    // ============================================
    // DISHES
    // ============================================
    
    getDishes: async (token: string, categoryId?: number, search?: string): Promise<Dish[]> => {
        let url = `${API_URL}/waiter/dishes`;
        const params = new URLSearchParams();
        if (categoryId) params.append('category_id', categoryId.toString());
        if (search) params.append('search', search);
        if (params.toString()) url += `?${params.toString()}`;
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    getDish: async (token: string, id: number): Promise<Dish> => {
        const response = await fetch(`${API_URL}/waiter/dishes/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    // ============================================
    // ORDERS
    // ============================================
    
    getOrders: async (token: string, status?: string): Promise<Order[]> => {
        let url = `${API_URL}/waiter/orders`;
        if (status) url += `?status=${status}`;
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    getOrder: async (token: string, id: number): Promise<Order> => {
        const response = await fetch(`${API_URL}/waiter/orders/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    createOrder: async (token: string, data: { 
        table_id: number; 
        items: Array<{ dish_id: number; quantity: number; notes?: string }>;
        notes?: string;
    }): Promise<Order> => {
        const response = await fetch(`${API_URL}/waiter/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return response.json();
    },

    updateOrderStatus: async (token: string, orderId: number, status: string): Promise<Order> => {
        const response = await fetch(`${API_URL}/waiter/orders/${orderId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });
        return response.json();
    },

    addItemToOrder: async (token: string, orderId: number, data: { 
        dish_id: number; 
        quantity: number; 
        notes?: string;
    }): Promise<OrderItem> => {
        const response = await fetch(`${API_URL}/waiter/orders/${orderId}/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return response.json();
    },

    removeItemFromOrder: async (token: string, orderId: number, itemId: number): Promise<{ message: string }> => {
        const response = await fetch(`${API_URL}/waiter/orders/${orderId}/items/${itemId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    },

    // ============================================
    // STATISTIQUES
    // ============================================
    
    getStats: async (token: string): Promise<Stats> => {
        const response = await fetch(`${API_URL}/waiter/stats`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.json();
    }
};

export default waiterApi;