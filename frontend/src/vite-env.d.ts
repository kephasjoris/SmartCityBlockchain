
/// <reference types="vite/client" />

import "vite/client";

declare global {
    interface Window {
        ethereum?: any;
    }
}

export {};
