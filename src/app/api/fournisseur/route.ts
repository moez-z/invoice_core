import { NextRequest, NextResponse } from "next/server";
import fournisseurModel from "@/models/fournisseur.model";
import { connectDB } from "@/lib/connectDB";
import { auth } from "@/lib/auth";

// ─── POST - Create single fournisseur ────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized access" },
        { status: 401 },
      );
    }

    const { full_name, code, telephone, address } = await request.json();

    const payload = {
      full_name,
      code,
      telephone: telephone ?? null,
      address: address ?? null,
      userId: session.user.id,
    };

    await connectDB();

    const data = await fournisseurModel.create(payload);

    return NextResponse.json({
      message: "Fournisseur created successfully",
      data: data,
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error?.message || "Something went wrong" },
      { status: 500 },
    );
  }
}

// ─── PATCH - Bulk create fournisseurs ────────────────────────────────────────

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized access" },
        { status: 401 },
      );
    }

    const body = await request.json();

    if (!Array.isArray(body) || body.length === 0) {
      return NextResponse.json(
        { message: "Expected a non-empty array of fournisseurs" },
        { status: 400 },
      );
    }

    const payload = body.map((item) => ({
      full_name: item.full_name,
      code: item.code,
      telephone: item.telephone ?? null,
      address: item.address ?? null,
      userId: session.user.id,
    }));

    await connectDB();

    const data = await fournisseurModel.insertMany(payload);

    return NextResponse.json({
      message: "All fournisseurs created successfully",
      data: data,
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error?.message || "Something went wrong" },
      { status: 500 },
    );
  }
}

// ─── GET - Get all or single fournisseur ─────────────────────────────────────

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized access" },
        { status: 401 },
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const fournisseurId = searchParams.get("fournisseurId");

    const limit = 5;
    const skip = (page - 1) * limit;

    const query = {
      ...(fournisseurId && { _id: fournisseurId }),
      userId: session.user.id,
    };

    const [allFournisseurs, totalCount] = await Promise.all([
      fournisseurModel
        .find(query)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      fournisseurModel.countDocuments(query),
    ]);

    const totalPage = Math.ceil(totalCount / limit);

    return NextResponse.json({
      message: "Success",
      data: allFournisseurs,
      totalCount,
      totalPage,
      page,
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error?.message || "Something went wrong" },
      { status: 500 },
    );
  }
}

// ─── PUT - Update fournisseur ─────────────────────────────────────────────────

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized access" },
        { status: 401 },
      );
    }

    const { fournisseurId, full_name, code, telephone, address } =
      await request.json();

    if (!fournisseurId) {
      return NextResponse.json(
        { message: "fournisseurId is required" },
        { status: 400 },
      );
    }

    const payload = {
      full_name,
      code,
      telephone: telephone ?? null,
      address: address ?? null,
    };

    await connectDB();

    await fournisseurModel.findByIdAndUpdate({ _id: fournisseurId, userId: session.user.id }, payload);

    return NextResponse.json({
      message: "Fournisseur updated successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error?.message || "Something went wrong" },
      { status: 500 },
    );
  }
}

// ─── DELETE - Delete fournisseur ──────────────────────────────────────────────

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized access" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);
    const fournisseurId = searchParams.get("fournisseurId");

    if (!fournisseurId) {
      return NextResponse.json(
        { message: "fournisseurId is required" },
        { status: 400 },
      );
    }

    await connectDB();

    await fournisseurModel.findByIdAndDelete(fournisseurId);

    return NextResponse.json({
      message: "Fournisseur deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: error?.message || "Something went wrong" },
      { status: 500 },
    );
  }
}
