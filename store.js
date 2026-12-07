/* ============================================================
   N.A.C.T.O.N.E. — Store (localStorage-backed data layer)
   ------------------------------------------------------------
   This is a front-end only persistence layer used to simulate
   the Supabase backend described in the project brief. All
   writes are local to the browser. To wire up a real backend,
   replace the methods below with Supabase client calls.
   ============================================================ */

(function (global) {
  "use strict";

  const NS = "nactone:v1:";
  const KEYS = {
    projects:    NS + "projects",
    requests:    NS + "requests",
    contacts:    NS + "contacts",
    users:       NS + "users",
    notifications: NS + "notifications",
    activity:    NS + "activity",
    content:     NS + "content",
    team:        NS + "team",
    authUser:    NS + "auth:user",
    authAdmin:   NS + "auth:admin",
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.warn("Store read failed for", key, e);
      return fallback;
    }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (e) { console.warn("Store write failed for", key, e); }
    return value;
  }
  function uid(prefix) {
    return (prefix || "id") + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function now() { return new Date().toISOString(); }

  /* ---------- Seed default data on first load ---------- */
  function seed() {
    if (!localStorage.getItem(KEYS.projects)) {
      write(KEYS.projects, [
        {
          id: uid("proj"),
          name: "Amiimu Gadgets",
          category: "E-commerce / Technology",
          status: "completed",
          date: "2025",
          description: "Amiimu Gadgets is a completed e-commerce platform built for a consumer electronics retailer. The project covers product catalog, secure checkout, order management and a lightweight admin interface.",
          website: "https://amiimugadgets.example",
          image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
          createdAt: now(),
        }
      ]);
    }
    if (!localStorage.getItem(KEYS.team)) {
      write(KEYS.team, [
        { id: uid("team"), role: "CEO", name: "[Name to be added]", bio: "Biography to be added through the management dashboard.", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80" },
        { id: uid("team"), role: "Co-CEO", name: "[Name to be added]", bio: "Biography to be added through the management dashboard.", photo: "https://images.unsplash.com/photo-1573497019418-b400bb3ab074?auto=format&fit=crop&w=800&q=80" },
      ]);
    }
    if (!localStorage.getItem(KEYS.content)) {
      write(KEYS.content, {
        heroHeadline: "An academy for those who build, teach and lead with technology.",
        heroLead: "N.A.C.T.O.N.E. is the National Academy of Coding, Technology and Online Network Education. We develop real projects, deliver professional digital services, and prepare the next generation of builders.",
        aboutBody: "N.A.C.T.O.N.E. stands for the National Academy of Coding, Technology and Online Network Education. The organization combines applied technology development with education, partnering with clients and learners to build durable digital products. Detailed organization background will be added through the management dashboard.",
        mission: "To build technology that is honest, useful and enduring, and to teach the practice of building it well.",
        contactEmail: "hello@nactone.example",
        contactPhone: "+000 000 0000",
        contactAddress: "Address to be added",
        learningStatus: "The Learning platform is in preparation. Courses, materials and announcements will be published here when available.",
      });
    }
    if (!localStorage.getItem(KEYS.notifications)) write(KEYS.notifications, []);
    if (!localStorage.getItem(KEYS.activity))    write(KEYS.activity, []);
    if (!localStorage.getItem(KEYS.users))       write(KEYS.users, []);
    if (!localStorage.getItem(KEYS.requests))   write(KEYS.requests, []);
    if (!localStorage.getItem(KEYS.contacts))   write(KEYS.contacts, []);
  }

  /* ---------- Activity log helper ---------- */
  function logActivity(title, meta, performedBy) {
    const list = read(KEYS.activity, []);
    list.unshift({ id: uid("act"), title, meta: meta || "", performedBy: performedBy || "System", at: now() });
    write(KEYS.activity, list.slice(0, 200));
  }

  /* ---------- Notifications helper ---------- */
  function notify(title, description, link) {
    const list = read(KEYS.notifications, []);
    list.unshift({ id: uid("ntf"), title, description, link: link || null, read: false, at: now() });
    write(KEYS.notifications, list.slice(0, 100));
  }

  /* ---------- Public API ---------- */
  const Store = {
    KEYS, uid, now, seed, logActivity, notify, read, write,

    /* Projects */
    listProjects() { return read(KEYS.projects, []); },
    getProject(id) { return this.listProjects().find(p => p.id === id); },
    addProject(data) {
      const list = this.listProjects();
      const item = { id: uid("proj"), createdAt: now(), ...data };
      list.push(item);
      write(KEYS.projects, list);
      logActivity("Project created", item.name, "Administrator");
      notify("Project created", `“${item.name}” was added to the public Projects page.`, "#/projects");
      return item;
    },
    updateProject(id, patch) {
      const list = this.listProjects().map(p => p.id === id ? { ...p, ...patch } : p);
      write(KEYS.projects, list);
      const updated = list.find(p => p.id === id);
      logActivity("Project updated", updated ? updated.name : id, "Administrator");
      return updated;
    },
    deleteProject(id) {
      const list = this.listProjects();
      const item = list.find(p => p.id === id);
      write(KEYS.projects, list.filter(p => p.id !== id));
      logActivity("Project removed", item ? item.name : id, "Administrator");
    },

    /* Project requests (Hire Us) */
    listRequests() { return read(KEYS.requests, []); },
    addRequest(data) {
      const list = this.listRequests();
      const item = { id: uid("req"), status: "New", createdAt: now(), ...data };
      list.unshift(item);
      write(KEYS.requests, list);
      logActivity("New project request", item.fullName + " — " + item.projectType, "System");
      notify("New project request", `${item.fullName} submitted a request for ${item.projectType}.`, "#/projects/requests");
      return item;
    },
    updateRequest(id, patch) {
      const list = this.listRequests().map(r => r.id === id ? { ...r, ...patch } : r);
      write(KEYS.requests, list);
      const updated = list.find(r => r.id === id);
      if (patch && patch.status) {
        logActivity("Project request updated", `Status set to ${patch.status}`, "Administrator");
      }
      return updated;
    },
    deleteRequest(id) {
      const list = this.listRequests();
      const item = list.find(r => r.id === id);
      write(KEYS.requests, list.filter(r => r.id !== id));
      logActivity("Project request removed", item ? item.fullName : id, "Administrator");
    },

    /* Contact messages */
    listContacts() { return read(KEYS.contacts, []); },
    addContact(data) {
      const list = this.listContacts();
      const item = { id: uid("msg"), status: "New", createdAt: now(), ...data };
      list.unshift(item);
      write(KEYS.contacts, list);
      logActivity("New contact message", item.name, "System");
      notify("New contact message", `${item.name} sent an inquiry.`, "#/content");
      return item;
    },

    /* Users */
    listUsers() { return read(KEYS.users, []); },
    addUser(data) {
      const list = this.listUsers();
      const item = { id: uid("usr"), status: "Active", createdAt: now(), lastSignIn: now(), ...data };
      list.unshift(item);
      write(KEYS.users, list);
      logActivity("New user registered", item.email, "System");
      notify("New user registered", `A new account was created by ${item.email}.`, "#/users");
      return item;
    },
    updateUser(id, patch) {
      const list = this.listUsers().map(u => u.id === id ? { ...u, ...patch } : u);
      write(KEYS.users, list);
      logActivity("User account updated", id, "Administrator");
      return list.find(u => u.id === id);
    },

    /* Notifications */
    listNotifications() { return read(KEYS.notifications, []); },
    markRead(id) {
      const list = this.listNotifications().map(n => n.id === id ? { ...n, read: true } : n);
      write(KEYS.notifications, list);
    },
    markAllRead() {
      const list = this.listNotifications().map(n => ({ ...n, read: true }));
      write(KEYS.notifications, list);
    },

    /* Activity log */
    listActivity() { return read(KEYS.activity, []); },

    /* Team */
    listTeam() { return read(KEYS.team, []); },
    updateTeamMember(id, patch) {
      const list = this.listTeam().map(m => m.id === id ? { ...m, ...patch } : m);
      write(KEYS.team, list);
      logActivity("Team member updated", id, "Administrator");
      return list.find(m => m.id === id);
    },

    /* Content */
    getContent() { return read(KEYS.content, {}); },
    updateContent(patch) {
      const next = { ...this.getContent(), ...patch };
      write(KEYS.content, next);
      logActivity("Website content updated", Object.keys(patch).join(", "), "Administrator");
      return next;
    },

    /* Auth (front-end only simulation) */
    setAuthUser(user)  { write(KEYS.authUser, user); },
    getAuthUser()      { return read(KEYS.authUser, null); },
    clearAuthUser()    { localStorage.removeItem(KEYS.authUser); },
    setAuthAdmin(admin){ write(KEYS.authAdmin, admin); },
    getAuthAdmin()     { return read(KEYS.authAdmin, null); },
    clearAuthAdmin()   { localStorage.removeItem(KEYS.authAdmin); },
  };

  seed();
  global.NactoneStore = Store;
})(window);
