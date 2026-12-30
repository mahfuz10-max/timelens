import { db } from '../services/db'
db()
  .then((d) => d.collection('SearchCache').deleteMany({}))
  .then((r) => {
    console.log('Invalidated', r.deletedCount, 'searches')
    process.exit(0)
  })
  .catch(() => process.exit(1))
