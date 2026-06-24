'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Upload, Trash2, Image, Plus } from 'lucide-react'
import type { GalleryImage } from '@/types'

export default function AdminGaleria() {
  const supabase = createClient()
  const [images, setImages] = useState<GalleryImage[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [categories, setCategories] = useState<string[]>([])

  useEffect(() => {
    fetchImages()
  }, [])

  const fetchImages = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('gallery_images')
      .select('*')
      .order('created_at', { ascending: false })

    if (data) {
      const imgs = data as GalleryImage[]
      setImages(imgs)
      const cats = [...new Set(imgs.map(i => i.category).filter(Boolean))] as string[]
      setCategories(cats)
    }
    setLoading(false)
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Selecione apenas arquivos de imagem')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('A imagem deve ter no máximo 5MB')
      return
    }

    setUploading(true)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `gallery/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(filePath)

      const category = prompt('Categoria da imagem (opcional):') || undefined

      const { error: dbError } = await supabase
        .from('gallery_images')
        .insert({
          url: publicUrl,
          category: category || null,
        })

      if (dbError) throw dbError

      toast.success('Imagem enviada com sucesso')
      fetchImages()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao enviar imagem'
      toast.error(message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleDelete = async (image: GalleryImage) => {
    try {
      const { error: dbError } = await supabase
        .from('gallery_images')
        .delete()
        .eq('id', image.id)

      if (dbError) throw dbError

      const path = image.url.split('/').pop()
      if (path) {
        await supabase.storage.from('images').remove([`gallery/${path}`])
      }

      toast.success('Imagem removida')
      fetchImages()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao remover imagem'
      toast.error(message)
    }
  }

  const handleUpdateAlt = async (image: GalleryImage, alt: string) => {
    const { error } = await supabase
      .from('gallery_images')
      .update({ alt: alt || null })
      .eq('id', image.id)

    if (error) {
      toast.error('Erro ao atualizar descrição')
    } else {
      setImages(prev => prev.map(i => i.id === image.id ? { ...i, alt } : i))
      toast.success('Descrição atualizada')
    }
  }

  const filteredImages = categoryFilter === 'all'
    ? images
    : images.filter(i => i.category === categoryFilter)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-800">Galeria</h1>
          <p className="text-zinc-500 mt-1">Gerencie as imagens do seu trabalho</p>
        </div>
        <div className="flex items-center gap-3">
          {categories.length > 0 && (
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Todas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <label className="cursor-pointer">
            <Button variant="default" className="relative" disabled={uploading}>
              {uploading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Enviando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Upload
                </span>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUpload}
                disabled={uploading}
              />
            </Button>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-600 border-t-transparent" />
        </div>
      ) : filteredImages.length === 0 ? (
        <div className="text-center py-16">
          <Image className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
          <p className="text-zinc-500 mb-4">
            {images.length === 0 ? 'Nenhuma imagem na galeria' : 'Nenhuma imagem nesta categoria'}
          </p>
          {images.length === 0 && (
            <label className="cursor-pointer">
              <Button>
                <Upload className="h-4 w-4 mr-2" />
                Enviar Primeira Imagem
                <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
              </Button>
            </label>
          )}
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {filteredImages.map((image) => (
            <Card key={image.id} className="border-pink-100 break-inside-avoid overflow-hidden">
              <div className="relative group">
                <img
                  src={image.url}
                  alt={image.alt || 'Imagem da galeria'}
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(image)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardContent className="p-3">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Descrição da imagem..."
                    value={image.alt || ''}
                    onChange={(e) => {
                      const newAlt = e.target.value
                      setImages(prev => prev.map(i => i.id === image.id ? { ...i, alt: newAlt } : i))
                    }}
                    onBlur={(e) => handleUpdateAlt(image, e.target.value)}
                    className="text-xs h-8"
                  />
                </div>
                {image.category && (
                  <span className="inline-block mt-1 text-[10px] bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full">
                    {image.category}
                  </span>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
