const express = require("express");
const app = express();

app.use(express.json());

let serverDB = {
  work_orders: {
    wo_0: {
      id: "wo_0",
      location_name: "Essex",
      work_order_number: "WO-1000",
      category_name: "Fix HVAC unit",
      description: "test",
      client_name: "BurgerKng",
      action_count: 2,
      visit_count: 10,
      _changedAt: Date.now(),
    },
    wo_1: {
      id: "wo_1",
      location_name: "Essex",
      work_order_number: "WO-1001",
      category_name: "Fix HVAC unit",
      client_name: "BurgerKng",
      description: "Repair the air conditioning unit on the 2nd floor",
      action_count: 3,
      visit_count: 6,
      _changedAt: Date.now(),
    },
    wo_2: {
      id: "wo_2",
      location_name: "Essex",
      work_order_number: "WO-1002",
      category_name: "Replace lighting",
      client_name: "BurgerKng",
      description: "Repair the fryer",
      action_count: 5,
      visit_count: 7,
      _changedAt: Date.now(),
    },
    wo_3: {
      id: "wo_3",
      location_name: "Essex",
      work_order_number: "WO-1003",
      category_name: "Check fire alarms",
      client_name: "BurgerKng",
      description: "Test and reset fire alarm system in all classrooms",
      action_count: 5,
      visit_count: 2,
      _changedAt: Date.now(),
    },
    wo_4: {
      id: "wo_4",
      location_name: "Esseasda",
      work_order_number: "WO-1004",
      category_name: "Check fire doors",
      client_name: "Maccys DS",
      description: "Test and reset",
      action_count: 5,
      visit_count: 2,
      _changedAt: Date.now(),
    },
    wo_5: {
      id: "wo_5",
      location_name: "Esseadfasda",
      work_order_number: "WO-1005",
      category_name: "Check fire",
      client_name: "Maccys DS",
      description: "Test and reset",
      action_count: 5,
      visit_count: 2,
      _changedAt: Date.now(),
    },
  },
};

let lastServerTimestamp = Date.now();

// PULL CHANGES Server → Client

app.post("/sync/pull", (req, res) => {
  const lastPulledAt = Number(req.body.last_pulled_at) || 0;
  console.log("📥 PULL request - lastPulledAt:", lastPulledAt);

  const changes = {
    work_orders: {
      created: [],
      updated: [],
      deleted: [],
    },
  };

  for (const id in serverDB.work_orders) {
    const { _changedAt, ...record } = serverDB.work_orders[id]; // splits off _changedAt

    if (lastPulledAt === 0) {
      changes.work_orders.created.push(record); // clean record, no _changedAt ✅
    } else if (_changedAt > lastPulledAt) {
      changes.work_orders.updated.push(record); // clean record, no _changedAt ✅
    }
  }

  console.log(JSON.stringify(lastPulledAt).substring(1640, 1660));

  console.log("pull req completed");
  console.log(serverDB);

  res.json({
    changes,
    timestamp: lastServerTimestamp,
  });
});

// ---------------------------------------------
// PUSH CHANGES Client → Server

app.post("/sync/push", (req, res) => {
  const changes = req.body;
  console.log("📥 wtearmelon --> server", changes);

  const workOrderChanges = changes.work_orders || {};

  // Created records
  (workOrderChanges.created || []).forEach((item) => {
    const { _status, _changed, ...record } = item;
    serverDB.work_orders[item.id] = {
      ...record,
      _changedAt: Date.now(),
    };
  });

  // Updated records
  (workOrderChanges.updated || []).forEach((item) => {
    const { _status, _changed, ...record } = item;
    serverDB.work_orders[item.id] = {
      ...record,
      _changedAt: Date.now(),
    };
  });

  // Deleted records
  (workOrderChanges.deleted || []).forEach((id) => {
    console.log("🗑️  Deleting work order:", id);
    delete serverDB.work_orders[id];
  });

  console.log("updated DB", serverDB);

  res.json({ ok: true });
});

app.listen(3000, () => {
  console.log(
    "🚀 Watermelon test sync server running on http://localhost:3000",
  );
});
