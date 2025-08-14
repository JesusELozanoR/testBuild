"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestQueueService = void 0;
class RequestQueueService {
    static enqueue(task) {
        this.queue.push(task);
        console.log(`Tarea agregada a la cola. Tamaño actual de la cola: ${this.queue.length}`);
        this.processQueue();
    }
    static async processQueue() {
        if (this.isProcessing)
            return;
        this.isProcessing = true;
        while (this.queue.length > 0) {
            const tasksToProcess = this.queue.splice(0, this.concurrencyLimit);
            console.log(`Procesando ${tasksToProcess.length} tarea(s)...`);
            await Promise.all(tasksToProcess.map(task => task()));
            await this.delay(this.delayMs);
        }
        this.isProcessing = false;
    }
    static delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.RequestQueueService = RequestQueueService;
RequestQueueService.queue = [];
RequestQueueService.isProcessing = false;
RequestQueueService.concurrencyLimit = 1;
RequestQueueService.delayMs = 1000;
