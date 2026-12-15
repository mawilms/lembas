import { defineStore } from 'pinia'
import { ref } from 'vue'
import { GetAddons } from '@bindings/github.com/mawilms/lembas/app'
import type { AddonMap } from '@bindings/github.com/mawilms/lembas/models'
import { useSort } from '@/utils.ts'
import type { Addon } from '@bindings/github.com/mawilms/lembas/internal'

export const useAddonsStore = defineStore('addons', () => {
    const addons = ref<Addon[]>([])
    const remoteAddons = ref<Addon[]>([])

    const { sortAddons } = useSort()

    const getAddons = async (forceReload: boolean) => {
        if (remoteAddons.value.length > 0) {
            return
        }

        const fetchedAddons = await GetAddons(forceReload)

        addons.value = sortAddons(
            Object.values(fetchedAddons.localAddons ?? {}).filter((addon): addon is Addon => addon !== undefined),
            false
        )
        remoteAddons.value = sortAddons(
            Object.values(fetchedAddons.remoteAddons ?? {}).filter((addon): addon is Addon => addon !== undefined),
            false
        )
    }

    const setAddons = (newAddons: AddonMap['localAddons']) => {
        addons.value = sortAddons(
            Object.values(newAddons ?? {}).filter((addon): addon is Addon => addon !== undefined),
            false
        )
    }

    const setRemoteAddons = (newAddons: AddonMap['remoteAddons']) => {
        remoteAddons.value = sortAddons(
            Object.values(newAddons ?? {}).filter((addon): addon is Addon => addon !== undefined),
            false
        )
    }

    return { addons, remoteAddons, setAddons, setRemoteAddons, getAddons }
})
