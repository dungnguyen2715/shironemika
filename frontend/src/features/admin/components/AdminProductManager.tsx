import React, { useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { ModalDialog } from '@/shared/components/ModalDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/components/ui/alert-dialog';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { Textarea } from '@/shared/components/ui/textarea';
import { useApp } from '@/shared/context/AppContext';
import { uploadImage } from '@/shared/api/media';
import type { Product, ProductCategory } from '@/shared/types';
import { formatVND, pickText } from '@/shared/utils/format';

const MAX_PRODUCT_IMAGES = 12;

export const AdminProductManager: React.FC = () => {
  const { products, saveProduct, deleteProduct, adjustInventory, resourceStatus, lang, t } = useApp();
  const [editing, setEditing] = useState<Product | null>(null);
  const [priceInput, setPriceInput] = useState('');
  const [actionError, setActionError] = useState('');
  const [formError, setFormError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageUpload = async (files: File[]) => {
    if (!editing || files.length === 0) return;
    const existingCount = editing.images.filter((image) => image.trim()).length;
    if (existingCount + files.length > MAX_PRODUCT_IMAGES) {
      setUploadError(lang === 'vi' ? 'Mỗi sản phẩm có thể có tối đa 12 ảnh.' : 'A product can have up to 12 images.');
      return;
    }

    setUploadError('');
    setUploadingImage(true);
    try {
      for (const file of files) {
        const { url } = await uploadImage(file, 'products');
        setEditing((current) => current ? {
          ...current,
          images: [...current.images.filter((image) => image.trim()), url],
        } : current);
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const openNewProduct = () => {
    setPriceInput('');
    setActionError('');
    setFormError('');
    setUploadError('');
    setEditing({
      id: '',
      category: 'standee',
      name: { vi: '', en: '' },
      description: { vi: '', en: '' },
      price: 0,
      discountPrice: undefined,
      stock: 0,
      images: [''],
      dimensions: '',
    });
  };

  const openEditProduct = (product: Product) => {
    setPriceInput(String(product.price));
    setActionError('');
    setFormError('');
    setUploadError('');
    setEditing(product);
  };

  const closeProductDialog = () => {
    setEditing(null);
    setFormError('');
    setUploadError('');
  };

  return (
    <div className="space-y-5">
      {actionError && <p role="alert" className="border border-[var(--border-strong)] bg-[var(--accent-surface)] px-4 py-2 text-sm">{actionError}</p>}
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--text-muted)]">
          {lang === 'vi'
            ? `Tổng ${products.length} sản phẩm vật lý trong cửa hàng`
            : `${products.length} physical products in catalog`}
        </p>
        <Button type="button" onClick={openNewProduct}>
          <Plus className="h-3.5 w-3.5" />
          <span>{t('common.add')}</span>
        </Button>
      </div>

      <Table className="min-w-[700px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>{lang === 'vi' ? 'Sản phẩm' : 'Product'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Danh mục' : 'Category'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Giá gốc' : 'Price'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Giảm giá' : 'Discount'}</TableHead>
            <TableHead>{lang === 'vi' ? 'Tồn kho' : 'Stock'}</TableHead>
            <TableHead className="text-right">{lang === 'vi' ? 'Thao tác' : 'Actions'}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.length === 0 && <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-[var(--text-muted)]">{resourceStatus.products.loading ? (lang === 'vi' ? 'Đang tải sản phẩm…' : 'Loading products…') : (lang === 'vi' ? 'Chưa có sản phẩm.' : 'No products yet.')}</TableCell></TableRow>}
          {products.map((prod) => {
            const statusLabel =
              prod.stock <= 0
                ? t('shop.outOfStock')
                : prod.stock <= 5
                  ? t('shop.lowStock')
                  : t('shop.inStock');
            return (
              <TableRow key={prod.id}>
                <TableCell className="font-medium">{pickText(prod.name, lang)}</TableCell>
                <TableCell className="text-xs uppercase text-[var(--text-muted)]">
                  {t(`shop.cat.${prod.category}`)}
                </TableCell>
                <TableCell>{formatVND(prod.price)}</TableCell>
                <TableCell>
                  {prod.discountPrice ? (
                    <Badge variant="accent">{formatVND(prod.discountPrice)}</Badge>
                  ) : (
                    <span className="text-xs text-[var(--text-soft)]">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const reason = window.prompt(lang === 'vi' ? 'Lý do điều chỉnh tồn kho:' : 'Inventory adjustment reason:');
                        if (reason?.trim()) void adjustInventory(prod.id, -1, reason.trim()).catch((error) => setActionError(error instanceof Error ? error.message : 'Request failed'));
                      }}
                      className="h-6 w-6 border border-[var(--border-hairline)] text-xs"
                      aria-label="Decrease stock"
                    >
                      -
                    </button>
                    <span className="min-w-[2rem] text-center font-semibold">{prod.stock}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const reason = window.prompt(lang === 'vi' ? 'Lý do điều chỉnh tồn kho:' : 'Inventory adjustment reason:');
                        if (reason?.trim()) void adjustInventory(prod.id, 1, reason.trim()).catch((error) => setActionError(error instanceof Error ? error.message : 'Request failed'));
                      }}
                      className="h-6 w-6 border border-[var(--border-hairline)] text-xs"
                      aria-label="Increase stock"
                    >
                      +
                    </button>
                    <span className="ml-1 text-[10px] tracking-[0.1em] uppercase text-[var(--text-muted)]">
                      {statusLabel}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="inline-flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => openEditProduct(prod)}>
                      <Pencil className="h-3 w-3" />
                      <span>{t('common.edit')}</span>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button type="button" variant="outline" size="sm">
                          <Trash2 className="h-3 w-3" />
                          <span>{t('common.delete')}</span>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>{t('common.delete')}</AlertDialogTitle>
                          <AlertDialogDescription>
                            {pickText(prod.name, lang)}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                          <AlertDialogAction onClick={() => void deleteProduct(prod.id).catch((error) => setActionError(error instanceof Error ? error.message : 'Request failed'))}>
                            {t('common.delete')}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {/* Add / Edit Product Modal */}
      <ModalDialog
        open={editing !== null}
        onClose={closeProductDialog}
        title={editing?.name.vi ? t('common.edit') : t('common.add')}
      >
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const price = Number(priceInput);
              if (!/^\d+$/.test(priceInput) || !Number.isSafeInteger(price) || price < 1) {
                setFormError(lang === 'vi' ? 'Vui lòng nhập giá là số nguyên lớn hơn 0.' : 'Enter a whole-number price greater than 0.');
                return;
              }

              setSaving(true);
              setFormError('');
              void saveProduct({ ...editing, price }).then(() => setEditing(null)).catch((error) => setFormError(error instanceof Error ? error.message : 'Request failed')).finally(() => setSaving(false));
            }}
            className="space-y-4"
          >
            {formError && <p role="alert" className="border border-[var(--border-strong)] bg-[var(--accent-surface)] px-4 py-2 text-sm">{formError}</p>}
            <div>
              <Label className="mb-1">SKU (optional)</Label>
              <Input value={editing.sku ?? ''} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1">Name (VI)</Label>
                <Input
                  required
                  value={editing.name.vi}
                  onChange={(e) =>
                    setEditing({ ...editing, name: { ...editing.name, vi: e.target.value } })
                  }
                />
              </div>
              <div>
                <Label className="mb-1">Name (EN)</Label>
                <Input
                  required
                  value={editing.name.en}
                  onChange={(e) =>
                    setEditing({ ...editing, name: { ...editing.name, en: e.target.value } })
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <Label className="mb-1">Category</Label>
                <Select
                  value={editing.category}
                  onValueChange={(v) =>
                    setEditing({ ...editing, category: v as ProductCategory })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="albums">Albums</SelectItem>
                    <SelectItem value="standee">Standee</SelectItem>
                    <SelectItem value="prints">Prints</SelectItem>
                    <SelectItem value="keychains">Keychains</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1">Price (VND)</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]+"
                  required
                  value={priceInput}
                  onChange={(e) => {
                    setPriceInput(e.target.value);
                    setFormError('');
                  }}
                />
              </div>
              <div>
                <Label className="mb-1">Discount (VND)</Label>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={editing.discountPrice ?? ''}
                  placeholder="Optional"
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      discountPrice: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                />
              </div>
              <div>
                {editing.id ? <><Label className="mb-1">Stock</Label><Input type="number" value={editing.stock} disabled /></> : <><Label className="mb-1">Initial stock</Label><Input type="number" min={0} required value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} /></>}
              </div>
            </div>

            <div>
              <Label className="mb-1">Description (VI)</Label>
              <Textarea
                rows={2}
                required
                value={editing.description.vi}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    description: { ...editing.description, vi: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <Label className="mb-1">Description (EN)</Label>
              <Textarea
                rows={2}
                required
                value={editing.description.en}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    description: { ...editing.description, en: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <Label className="mb-1">{lang === 'vi' ? 'Ảnh sản phẩm' : 'Product images'}</Label>
              {uploadError && <p role="alert" className="mb-2 border border-[var(--border-strong)] bg-[var(--accent-surface)] px-3 py-2 text-sm">{uploadError}</p>}
              <div className="space-y-2">
                {editing.images.map((image, index) => (
                  <div key={`${index}-${image}`} className="flex items-center gap-2">
                    {image && <img src={image} alt={`${lang === 'vi' ? 'Ảnh sản phẩm' : 'Product image'} ${index + 1}`} className="h-12 w-12 shrink-0 border border-[var(--border-strong)] object-cover" />}
                    <Input
                      required
                      type="text"
                      pattern="^(?:/mock/[A-Za-z0-9._/-]+|https://\S+)$"
                      value={image}
                      placeholder="https://… or /mock/..."
                      onChange={(e) => setEditing({
                        ...editing,
                        images: editing.images.map((currentImage, currentIndex) => currentIndex === index ? e.target.value : currentImage),
                      })}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={editing.images.length <= 1 || uploadingImage}
                      onClick={() => setEditing({ ...editing, images: editing.images.filter((_, currentIndex) => currentIndex !== index) })}
                      aria-label={lang === 'vi' ? `Xóa ảnh ${index + 1}` : `Remove image ${index + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                <label className={`inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--border-strong)] px-3 py-2 text-xs font-semibold ${uploadingImage || editing.images.filter((image) => image.trim()).length >= MAX_PRODUCT_IMAGES ? 'opacity-60' : 'hover:bg-[var(--bg-subtle)]'}`}>
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingImage ? (lang === 'vi' ? 'Đang tải ảnh…' : 'Uploading images…') : (lang === 'vi' ? 'Tải thêm ảnh' : 'Upload more images')}</span>
                  <input
                    type="file"
                    accept="image/avif,image/jpeg,image/png,image/webp"
                    multiple
                    className="sr-only"
                    disabled={uploadingImage || editing.images.filter((image) => image.trim()).length >= MAX_PRODUCT_IMAGES}
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      if (files.length) void handleImageUpload(files);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{lang === 'vi' ? 'Tối đa 12 ảnh; ảnh đầu tiên làm ảnh chính. Chấp nhận AVIF, JPEG, PNG hoặc WebP, tối đa 10 MB mỗi ảnh.' : 'Up to 12 images; the first is the main image. AVIF, JPEG, PNG, or WebP, up to 10 MB each.'}</p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" disabled={saving || uploadingImage}>{saving ? (lang === 'vi' ? 'Đang lưu…' : 'Saving…') : t('common.save')}</Button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
