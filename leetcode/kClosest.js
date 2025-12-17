const PriorityQueue = require("js-priority-queue");

const kClosest = (points, k) => {
    const maxHeap = new PriorityQueue({
         comparator: function(a, b) { 
            return b.dist - a.dist; 
        } 
    });

    for(const [x,y] of points){
        const dist = x*x + y*y;

        maxHeap.queue({point:[x,y], dist});

        if(maxHeap.length > k){
            maxHeap.dequeue();
        }
    }
    const resultPoints = [];
    while(maxHeap.length > 0){
        const entry = maxHeap.dequeue();
        resultPoints.push(entry.point);
    }
    return resultPoints;
};

const points = [[1,3],[-2,2]];
const k = 1;
const result = kClosest(points,k);

console.log(result);