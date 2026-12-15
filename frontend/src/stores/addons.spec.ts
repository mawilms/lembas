import { beforeEach, describe, expect, test, vi } from 'vitest'
import { createPinia, setActivePinia, storeToRefs } from 'pinia'
import { useAddonsStore } from '@/stores/addons.ts'
import { GetAddons } from '@bindings/github.com/mawilms/lembas/app'
import type { AddonMap } from '@bindings/github.com/mawilms/lembas/models'
import type { Addon } from '@bindings/github.com/mawilms/lembas/internal'

vi.mock('@bindings/github.com/mawilms/lembas/app', () => ({
    GetAddons: vi.fn(),
}))

const mockedGetAddons = vi.mocked(GetAddons)
const localAddon: Addon = {
    id: 506,
    type: 'local',
    name: 'AH Buyout Calculator',
    author: 'MuNkEy',
    description: 'Hello World',
    version: '1.0.0',
    category: 'Others',
    downloads: 12345,
    updatedAt: '01/05/2026',
    archiveName: 'AH Buyout Calculator.zip',
    archiveSize: '5 MB',
    hasUpdate: false,
    isInstalled: true,
}
const inventoryAddon: Addon = {
    id: 414,
    type: 'remote',
    name: 'Inventory',
    author: 'Other',
    description: 'Inventory addon',
    version: '1.0.0',
    category: 'Others',
    downloads: 100,
    updatedAt: '01/05/2026',
    archiveName: 'Inventory.zip',
    archiveSize: '2 MB',
    hasUpdate: false,
    isInstalled: false,
}

describe('getAddons', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        vi.clearAllMocks()
    })

    test('fetch addons from the go backend', async () => {
        const mockResponse: AddonMap = {
            localAddons: { 506: localAddon },
            remoteAddons: { 414: inventoryAddon, 506: localAddon },
        }
        mockedGetAddons.mockResolvedValue(mockResponse)

        const store = useAddonsStore()
        const { addons, remoteAddons } = storeToRefs(store)
        const { getAddons } = store

        await getAddons(false)

        expect(Object.values(addons.value)).toEqual([localAddon])
        expect(Object.values(remoteAddons.value)).toEqual([localAddon, inventoryAddon])
    })

    test('handles null addon maps independently', async () => {
        mockedGetAddons.mockResolvedValueOnce({
            localAddons: null,
            remoteAddons: { 506: localAddon },
        })

        const firstStore = useAddonsStore()
        await firstStore.getAddons(false)

        expect(firstStore.addons).toEqual([])
        expect(firstStore.remoteAddons).toEqual([localAddon])

        setActivePinia(createPinia())
        mockedGetAddons.mockResolvedValueOnce({
            localAddons: { 506: localAddon },
            remoteAddons: null,
        })

        const secondStore = useAddonsStore()
        await secondStore.getAddons(false)

        expect(secondStore.addons).toEqual([localAddon])
        expect(secondStore.remoteAddons).toEqual([])
    })
})

describe('setAddons', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        vi.clearAllMocks()
    })

    test('set local addons', () => {

        const store = useAddonsStore()
        const { addons } = storeToRefs(store)
        const { setAddons } = store

        setAddons({
            506: {
                id: 506,
                name: 'AH Buyout Calculator',
                version: '1.0.0',
                category: 'Others',
                type: 'local',
                hasUpdate: true,
                updatedAt: '01/05/2026',
                downloads: 12345,
                author: 'MuNkEy',
                description: 'Hello World',
                isInstalled: true,
                archiveSize: '5 MB',
                archiveName: 'AH Buyout Calculator.zip',
            },
        })

        expect(Object.values(addons.value)).toEqual([
            {
                id: 506,
                name: 'AH Buyout Calculator',
                version: '1.0.0',
                category: 'Others',
                type: 'local',
                hasUpdate: true,
                updatedAt: '01/05/2026',
                downloads: 12345,
                author: 'MuNkEy',
                description: 'Hello World',
                isInstalled: true,
                archiveSize: '5 MB',
                archiveName: 'AH Buyout Calculator.zip',
            },
        ])

        setAddons(null)

        expect(addons.value).toEqual([])
    })
})

describe('setRemoteAddons', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        vi.clearAllMocks()
    })

    test('set remote addons', () => {

        const store = useAddonsStore()
        const { remoteAddons } = storeToRefs(store)
        const { setRemoteAddons } = store

        setRemoteAddons({
            506: {
                id: 506,
                name: 'AH Buyout Calculator',
                version: '1.0.0',
                category: 'Others',
                type: 'local',
                hasUpdate: true,
                updatedAt: '01/05/2026',
                downloads: 12345,
                author: 'MuNkEy',
                description: 'Hello World',
                isInstalled: true,
                archiveSize: '5 MB',
                archiveName: 'AH Buyout Calculator.zip',
            },
        })

        expect(Object.values(remoteAddons.value)).toEqual([
            {
                id: 506,
                name: 'AH Buyout Calculator',
                version: '1.0.0',
                category: 'Others',
                type: 'local',
                hasUpdate: true,
                updatedAt: '01/05/2026',
                downloads: 12345,
                author: 'MuNkEy',
                description: 'Hello World',
                isInstalled: true,
                archiveSize: '5 MB',
                archiveName: 'AH Buyout Calculator.zip',
            },
        ])

        setRemoteAddons(null)

        expect(remoteAddons.value).toEqual([])
    })
})
