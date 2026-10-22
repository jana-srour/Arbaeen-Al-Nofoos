const fs = require('fs');
let content = fs.readFileSync('src/context/AppContext.tsx', 'utf8');

// Replace in stopArbainiya
let target1 = `    setActivePrograms(updated);
    setActiveProgramId(resetProg.id);
    setArchivedPrograms(archived);

    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(updated));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, resetProg.id);
      localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(resetProg));
      localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(archived));
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}`;

let rep1 = `    setActivePrograms(updated);
    setActiveProgramId(resetProg.id);
    setArchivedPrograms(archived);
    setTasbihState(DEFAULT_TASBIH);

    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAMS, JSON.stringify(updated));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROGRAM_ID, resetProg.id);
      localStorage.setItem(STORAGE_KEYS.PROGRAM, JSON.stringify(resetProg));
      localStorage.setItem(STORAGE_KEYS.ARCHIVED_PROGRAMS, JSON.stringify(archived));
      localStorage.removeItem(STORAGE_KEYS.TASBIH);
      localStorage.setItem('forty_last_local_write', new Date().toISOString());
    } catch {}`;

content = content.replace(target1, rep1);

fs.writeFileSync('src/context/AppContext.tsx', content);
