# 现场手写示例

## Q130

```js
async function runPool(tasks, limit) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit');
  const results = new Array(tasks.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < tasks.length) {
      const index = nextIndex++;
      try {
        results[index] = { status: 'fulfilled', value: await tasks[index]() };
      } catch (reason) {
        results[index] = { status: 'rejected', reason };
      }
    }
  }

  const workers = Array.from({ length: Math.min(limit, tasks.length) }, worker);
  await Promise.all(workers);
  return results;
}
```

## Q133

```js
class LRUCache {
  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity < 0) throw new RangeError('capacity');
    this.capacity = capacity;
    this.entries = new Map();
  }

  get(key) {
    if (!this.entries.has(key)) return -1;
    const value = this.entries.get(key);
    this.put(key, value);
    return value;
  }

  put(key, value) {
    this.entries.delete(key);
    this.entries.set(key, value);
    if (this.entries.size > this.capacity) {
      this.entries.delete(this.entries.keys().next().value);
    }
  }
}
```

## Q134

```js
// 假设输入无环，根节点的 parentId 为 null。
function toForest(rows) {
  const nodes = new Map();
  const roots = [];
  for (const row of rows) {
    if (nodes.has(row.id)) throw new Error('重复 ID');
    nodes.set(row.id, { ...row, children: [] });
  }
  for (const node of nodes.values()) {
    if (node.parentId === null) {
      roots.push(node);
      continue;
    }
    const parent = nodes.get(node.parentId);
    if (!parent) throw new Error('找不到父节点');
    parent.children.push(node);
  }
  return roots;
}
```

## Q137

```js
// 以有限数值作为节点值，null 作为空指针标记。
function serialize(root) {
  const tokens = [];
  function write(node) {
    if (!node) {
      tokens.push(null);
      return;
    }
    tokens.push(node.val);
    write(node.left);
    write(node.right);
  }
  write(root);
  return JSON.stringify(tokens);
}

function deserialize(text) {
  const tokens = JSON.parse(text);
  if (!Array.isArray(tokens)) throw new Error('无效序列');
  let cursor = 0;
  function read() {
    const value = tokens[cursor++];
    if (value === null) return null;
    if (!Number.isFinite(value)) throw new Error('无效节点');
    return { val: value, left: read(), right: read() };
  }
  const root = read();
  if (cursor !== tokens.length) throw new Error('存在多余节点');
  return root;
}
```

## Q138

```js
function reverseList(head) {
  let previous = null;
  let current = head;
  while (current !== null) {
    const next = current.next;
    current.next = previous;
    previous = current;
    current = next;
  }
  return previous;
}
```

## Q139

```js
// 网格以字符 '1' 表示陆地，这个版本会修改输入。
function countIslands(grid) {
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let islands = 0;
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] !== '1') continue;
      islands++;
      const stack = [[row, col]];
      grid[row][col] = '0';
      while (stack.length) {
        const [r, c] = stack.pop();
        for (const [dr, dc] of directions) {
          const nr = r + dr;
          const nc = c + dc;
          if (grid[nr]?.[nc] !== '1') continue;
          grid[nr][nc] = '0';
          stack.push([nr, nc]);
        }
      }
    }
  }
  return islands;
}
```

## Q140

```js
function longestUniqueSubstring(text) {
  const lastSeen = new Map();
  let left = 0;
  let right = 0;
  let best = 0;
  for (const character of text) {
    const previous = lastSeen.get(character);
    if (previous !== undefined) left = Math.max(left, previous + 1);
    best = Math.max(best, right - left + 1);
    lastSeen.set(character, right++);
  }
  return best;
}
```

## Q142

```js
// 闭区间的端点相同也算重叠。
function mergeIntervals(intervals) {
  const sorted = [...intervals].sort(([startA], [startB]) => startA - startB);
  const merged = [];
  for (const [start, end] of sorted) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}
```

## Q143

```js
function compareVersions(first, second) {
  const left = first.split('.');
  const right = second.split('.');
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const a = (left[i] ?? '').replace(/^0+/, '');
    const b = (right[i] ?? '').replace(/^0+/, '');
    if (a.length !== b.length) return a.length < b.length ? -1 : 1;
    if (a !== b) return a < b ? -1 : 1;
  }
  return 0;
}
```

## Q146

```sql
-- 假设 Salary 每个员工只有一条当前有效且非空的薪资。
WITH ranked AS (
    SELECT e.department_number, e.employee_number, s.salary,
           DENSE_RANK() OVER (
               PARTITION BY e.department_number ORDER BY s.salary DESC
           ) AS salary_rank
    FROM Employee AS e
    JOIN Salary AS s ON s.employee_number = e.employee_number
)
SELECT department_number, employee_number, salary
FROM ranked
WHERE salary_rank = 1;
```
