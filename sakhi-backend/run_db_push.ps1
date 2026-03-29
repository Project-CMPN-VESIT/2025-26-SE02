$env:DATABASE_URL="postgresql://sakhi_user:1234@localhost:5432/sakhi"
.\node_modules\.bin\prisma db push --schema prisma/schema.prisma
