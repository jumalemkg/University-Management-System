import Swal from 'sweetalert2'

export async function confirmDelete(name = 'this record') {
  const result = await Swal.fire({
    title: 'Delete confirmation',
    html: `You are about to delete <strong>${name}</strong>. This cannot be undone.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Delete',
    cancelButtonText: 'Cancel',
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#77777a',
    reverseButtons: true,
  })
  return result.isConfirmed
}
