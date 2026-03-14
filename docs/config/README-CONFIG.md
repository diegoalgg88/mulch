# ⚡ Configuración Rápida - Mulch

## 🎯 Objetivo

Configurar Mulch para tracking de expertise en dominios específicos del proyecto.

---

## 📋 1. Archivos Creados

| Archivo | Propósito |
|---------|-----------|
| `docs/config/README-CONFIG.md` | Esta guía rápida |
| `docs/config/MULCH-CONFIG.md` | Guía completa de configuración |
| `docs/config/config.yaml.example` | Ejemplo de configuración |
| `docs/config/DOMAINS-GUIDE.md` | Guía de dominios de expertise |

---

## 🚀 2. Configuración en 3 Pasos

### **Paso 1: Inicializar Mulch**

```bash
# Inicializar en el root del proyecto
ml init

# Esto crea:
# - .mulch/
#   - config.yaml
#   - domains/
#   - records/
```

---

### **Paso 2: Agregar Dominios**

```bash
# Agregar dominios de expertise
ml add database
ml add security
ml add api-design
ml add testing
ml add performance
```

---

### **Paso 3: Registrar Expertise**

```bash
# Registrar conocimiento en un dominio
ml record database 'Use connection pooling with HikariCP for PostgreSQL'

# Con tipo específico
ml record security 'Implement rate limiting with Redis for auth endpoints' --type convention

# Con tags
ml record api 'Use RESTful naming conventions: GET /users, POST /users' --tags api,rest,naming
```

---

## 🎯 3. Comandos Principales

### **Gestión de Dominios**

```bash
# Agregar dominio
ml add <domain>

# Listar dominios
ml status

# Eliminar dominio
ml delete-domain <domain>
```

---

### **Registro de Expertise**

```bash
# Registrar nuevo conocimiento
ml record <domain> '<content>'

# Con tipo
ml record <domain> '<content>' --type <pattern|convention|decision|lesson>

# Con tags
ml record <domain> '<content>' --tags <tag1,tag2>
```

---

### **Query y Búsqueda**

```bash
# Query en dominio específico
ml query <domain> '<search-terms>'

# Búsqueda global
ml search '<search-terms>'

# Búsqueda en dominio
ml search '<search-terms>' --domain <domain>
```

---

### **Generación de Prime**

```bash
# Generar prime para todos los dominios
ml prime

# Generar prime para dominios específicos
ml prime database security
```

---

### **Aprendizaje Automático**

```bash
# Analizar cambios git y sugerir dominios
ml learn

# Ver registros recientes
ml ready
```

---

## 📊 4. Estructura de Directorios

```
project/
├── .mulch/
│   ├── config.yaml          # Configuración
│   ├── domains/
│   │   ├── database.json    # Dominio: database
│   │   ├── security.json    # Dominio: security
│   │   └── api-design.json  # Dominio: api-design
│   └── records/
│       ├── database/
│       │   ├── 20260314-001.json
│       │   └── 20260314-002.json
│       ├── security/
│       │   └── 20260314-001.json
│       └── api-design/
│           └── 20260314-001.json
└── docs/
    └── config/
        └── README-CONFIG.md
```

---

## 🎯 5. Tipos de Registros

| Tipo | Descripción | Ejemplo |
|------|-------------|---------|
| `pattern` | Patrón de diseño recurrente | Repository pattern para acceso a datos |
| `convention` | Convención de código | Naming conventions, estructura |
| `decision` | Decisión de arquitectura | Por qué elegimos PostgreSQL |
| `lesson` | Lección aprendida | Error encontrado y solución |

---

## 💡 6. Ejemplos de Uso

### **Dominio: Database**

```bash
# Agregar dominio
ml add database

# Registrar patrones
ml record database 'Use Repository pattern for data access' --type pattern
ml record database 'Use connection pooling with HikariCP' --type convention
ml record database 'PostgreSQL is preferred over MySQL for JSON support' --type decision
```

---

### **Dominio: Security**

```bash
# Agregar dominio
ml add security

# Registrar convenciones
ml record security 'Implement rate limiting with Redis' --type convention
ml record security 'Use bcrypt for password hashing' --type pattern
ml record security 'JWT tokens expire in 15 minutes' --type decision
```

---

### **Dominio: API Design**

```bash
# Agregar dominio
ml add api-design

# Registrar convenciones
ml record api 'Use RESTful naming: GET /users, POST /users' --type convention
ml record api 'Use pagination with ?page=1&limit=20' --type convention
ml record api 'Use 429 for rate limit responses' --type decision
```

---

## 🔗 7. Integración con Agentes

### **Prime para Agentes**

```bash
# Generar prime markdown para agentes
ml prime > AGENTS.md

# Esto genera un snippet como:

## Project Expertise

This project uses Mulch for expertise tracking.

### Domains
- **database**: PostgreSQL, HikariCP, Repository pattern
- **security**: Rate limiting, bcrypt, JWT
- **api**: RESTful, pagination

Run `ml prime` to update expertise records.
```

---

### **Onboard Snippet**

```bash
# Generar snippet para AGENTS.md o CLAUDE.md
ml onboard

# Output:
## Expertise Tracking

This project uses [Mulch](https://github.com/os-eco/mulch) for expertise tracking.

Domains: database, security, api-design

Run `ml prime` to generate expertise summary for agents.
```

---

## 🛠️ 8. Troubleshooting

### **Error: `Domain not found`**

```bash
# Verificar dominios existentes
ml status

# Agregar dominio si no existe
ml add <domain>
```

---

### **Error: `No records found`**

```bash
# Verificar que hay registros
ml status

# Agregar registros
ml record <domain> '<content>'
```

---

### **Error: `Invalid record type`**

```bash
# Tipos válidos: pattern, convention, decision, lesson
ml record <domain> '<content>' --type pattern
```

---

## 📊 9. Validación y Sync

```bash
# Validar registros contra schemas
ml validate

# Sync con git (stage + commit)
ml sync

# Ver cambios desde último commit
ml diff

# Ver cambios desde HEAD~1
ml diff HEAD~1
```

---

## ✅ 10. Checklist Final

- [ ] **1. Inicializar Mulch** con `ml init`
- [ ] **2. Agregar dominios** relevantes al proyecto
- [ ] **3. Registrar expertise** inicial
- [ ] **4. Ejecutar `ml validate`**
- [ ] **5. Generar prime** con `ml prime`
- [ ] **6. Agregar a AGENTS.md** con `ml onboard`

---

**¡Listo! Tu configuración de Mulch está activa.** 🚀

**Última actualización:** 2026-03-14
