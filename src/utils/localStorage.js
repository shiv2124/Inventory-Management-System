export function loadFromStorage(key, defaultValue){
    try{
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error loading ${key} from localStorage:`, error);
        return defaultValue;
    }
}

export function saveToStorage(key, value){
    try{
        localStorage.setItem(key, JSON.stringify(value));
    } catch(error){
        console.error(`Error saving ${key} to localStorage:`, error);
    }
}