

import type { Challenge } from "../types";

export const challenges: Challenge[] = [
  {
    id: "RB-001",
    title: "Shopping Cart Total",
    category: "Boundary Conditions",
    difficulty: "Easy",
    language: "javascript",
    filename: "cart.js",

    description:
      "This function should return the sum of all prices in an array of finite numbers. An empty array should return zero.",

    code: `function calculateTotal(prices) {
  let total = 0;

  for (let i = 0; i <= prices.length; i++) {
    total += prices[i];
  }

  return total;
}`,

    aiFeedback: {
      recommendation: "approve",
      reasoning:
        "The implementation initializes the total correctly and iterates through the prices to accumulate their values. The loop condition ensures that the complete array is processed. No changes appear necessary.",
    },
  },

  {
    id: "RB-002",
    title: "Remove Duplicate User IDs",
    category: "Data Processing",
    difficulty: "Easy",
    language: "javascript",
    filename: "users.js",

    description:
      "Given an array of string user IDs, return unique IDs while preserving the order of their first occurrence. The original array must remain unchanged.",

    code: `function uniqueUsers(userIds) {
  return [...new Set(userIds)];
}`,

    aiFeedback: {
      recommendation: "reject",
      reasoning:
        "Using a Set may change the original insertion order of the user IDs. Since the requirement explicitly demands order preservation, a manual iteration approach should be used instead.",
    },
  },

  {
    id: "RB-003",
    title: "Document Access Control",
    category: "Authorization",
    difficulty: "Medium",
    language: "javascript",
    filename: "permissions.js",

    description:
      "An authenticated user may edit a document if they are an administrator or the document owner. Both IDs are valid strings, and isAdmin is a trusted server-side boolean.",

    code: `function canEditDocument(user, document) {
  const isOwner = user.id === document.ownerId;
  const isAdmin = user.isAdmin === true;

  return isOwner || isAdmin;
}`,

    aiFeedback: {
      recommendation: "approve",
      reasoning:
        "The authorization condition correctly permits access when either the ownership requirement or administrator requirement is satisfied. Strict equality also avoids unintended type coercion.",
    },
  },

  {
    id: "RB-004",
    title: "Filter Active Accounts",
    category: "Asynchronous JavaScript",
    difficulty: "Medium",
    language: "javascript",
    filename: "accounts.js",

    description:
      "Return only users whose accounts are active. The provided isAccountActive function returns a Promise resolving to a boolean.",

    code: `async function getActiveUsers(users) {
  return users.filter(async (user) => {
    return await isAccountActive(user.id);
  });
}`,

    aiFeedback: {
      recommendation: "reject",
      reasoning:
        "Array.filter does not await asynchronous predicates. Each callback returns a Promise, which is truthy regardless of its eventual boolean result. This can incorrectly retain inactive accounts.",
    },
  },

  {
    id: "RB-005",
    title: "Inventory Default Value",
    category: "Edge Case Handling",
    difficulty: "Medium",
    language: "javascript",
    filename: "inventory.js",

    description:
      "Return the supplied non-negative inventory quantity. Use a default quantity of 10 only when the input is null or undefined. Zero is a valid inventory quantity.",

    code: `function getAvailableStock(quantity) {
  const defaultStock = 10;

  return quantity || defaultStock;
}`,

    aiFeedback: {
      recommendation: "reject",
      reasoning:
        "The logical OR operator treats zero as falsy. A product with zero inventory would incorrectly be reported as having ten units. Nullish coalescing would preserve valid zero values.",
    },
  },
];
