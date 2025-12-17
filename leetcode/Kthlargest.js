const PriorityQueue = require("js-priority-queue")

const findKthLargestLocal = (nums, k) => {
    const minHeap = new PriorityQueue();

    for(const num of nums){
        minHeap.queue(num);

    if(minHeap.length > k){
        minHeap.dequeue();
    }
}
    return minHeap.peek();
}

// Example usage to test (assuming your setup is correct):
const nums = [3, 2, 1, 5, 6, 4];
const k = 2;
const result = findKthLargestLocal(nums, k);

console.log(`Input Array: [${nums}]`);
console.log(`K: ${k}`);
console.log(`The Kth Largest Element is: ${result}`);