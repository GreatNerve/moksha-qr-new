"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateQrEntry, useDepartments } from "@/hooks/useQrEntries";

const Schema = z.object({
  name: z.string().min(1, "Required"),
  email: z.string().email("Invalid email"),
  rollNo: z.string().optional(),
  departmentId: z.string().optional(),
  customDeptName: z.string().optional(),
  customDeptCode: z.string().optional(),
  validDate: z.string().min(1, "Required"),
});

type FormInput = z.infer<typeof Schema>;

interface CreateQrModalProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
}

export function CreateQrModal({ open, onClose, defaultDate }: CreateQrModalProps) {
  const create = useCreateQrEntry();
  const { data: departments = [] } = useDepartments();
  const [customDept, setCustomDept] = useState(false);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormInput>({
    resolver: zodResolver(Schema),
    defaultValues: { validDate: defaultDate },
  });

  const customDeptName = watch("customDeptName") ?? "";

  useEffect(() => {
    if (open) {
      reset({ validDate: defaultDate });
      setCustomDept(false);
    }
  }, [open, defaultDate, reset]);

  const onSubmit = async (values: FormInput) => {
    const dept = departments.find((d) => d.id === values.departmentId);
    await create.mutateAsync({
      name: values.name,
      email: values.email,
      rollNo: values.rollNo || undefined,
      departmentId: customDept ? undefined : values.departmentId,
      departmentName: customDept ? values.customDeptName : dept?.name,
      departmentCode: customDept ? (values.customDeptCode || undefined) : undefined,
      validDate: values.validDate,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Create QR Entry</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input placeholder="Full name" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input type="email" placeholder="email@example.com" {...register("email")} />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Roll No <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Input placeholder="e.g. 2021UCS1234" {...register("rollNo")} />
          </div>

          <div className="space-y-1.5">
            <Label>Department <span className="text-muted-foreground text-xs">(optional)</span></Label>
            {!customDept ? (
              <Select
                onValueChange={(v) => {
                  if (v === "__new__") {
                    setCustomDept(true);
                    setValue("departmentId", "");
                  } else {
                    setValue("departmentId", v);
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name} ({d.code})</SelectItem>
                  ))}
                  <SelectItem value="__new__">+ Create new department</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <div className="space-y-2">
                <Input
                  placeholder="Department name (e.g. Computer Science)"
                  {...register("customDeptName")}
                />
                <Input
                  placeholder="Short code (e.g. CS) — optional, auto-generated if blank"
                  {...register("customDeptCode")}
                />
                <button
                  type="button"
                  onClick={() => { setCustomDept(false); setValue("customDeptName", ""); setValue("customDeptCode", ""); }}
                  className="text-xs text-muted-foreground underline"
                >
                  Cancel — pick existing instead
                </button>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Valid Date</Label>
            <Input type="date" {...register("validDate")} />
            {errors.validDate && <p className="text-xs text-destructive">{errors.validDate.message}</p>}
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}